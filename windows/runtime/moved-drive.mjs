// Photo folders on the same drive as the library follow it when Windows gives that drive another letter.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';

const BATCH = 1000;

/** The letter of a drive, such as "D:". Nothing for a folder on the network. */
export const getLetter = (folder) => /^[a-z]:/i.exec(folder)?.[0].toUpperCase();

/** The letter this drive had, if the same folder is now on another one. */
export const findEarlierLetter = (before, now) => {
  const [from, to] = [getLetter(before), getLetter(now)];
  const isSameFolder = path.resolve(before).slice(2).toLowerCase() === path.resolve(now).slice(2).toLowerCase();
  return from && to && from !== to && isSameFolder ? from : undefined;
};

/** Where a folder is now. A folder that isn't on the drive under its new letter stays as it was. */
export const follow = (folder, { from, to }) => {
  const moved = to + folder.slice(2);
  return getLetter(folder) === from && existsSync(moved) ? moved : folder;
};

/** Changes the places in the database before the server starts, so a scan never takes the photos for missing ones. */
export const moveFolders = async (database, { from, to }) => {
  const { rows: libraries } = await database.query('SELECT "id", "importPaths", "exclusionPatterns" FROM "library"');
  await database.query('BEGIN');
  try {
    for (const { id, importPaths, exclusionPatterns } of libraries) {
      const moved = importPaths.filter((item) => follow(item, { from, to }) !== item);
      if (moved.length === 0) {
        continue;
      }
      const isMoved = (item) => moved.some((folder) => item === folder || item.startsWith(folder.endsWith('/') ? folder : `${folder}/`));
      await database.query('UPDATE "library" SET "importPaths" = $2, "exclusionPatterns" = $3 WHERE "id" = $1', [
        id,
        importPaths.map((item) => (moved.includes(item) ? to + item.slice(2) : item)),
        exclusionPatterns.map((item) => (getLetter(item) === from ? to + item.slice(2) : item)),
      ]);

      const { rows: assets } = await database.query('SELECT "id", "originalPath" AS "path" FROM "asset" WHERE "libraryId" = $1', [id]);
      const files = assets.filter((asset) => isMoved(asset.path)).map((asset) => ({ id: asset.id, path: to + asset.path.slice(2) }));
      for (let start = 0; start < files.length; start += BATCH) {
        const batch = files.slice(start, start + BATCH);
        await database.query(
          `UPDATE "asset" SET "originalPath" = moved.path, "checksum" = decode(moved.checksum, 'hex'), "checksumAlgorithm" = 'sha1-path'
            FROM unnest($1::uuid[], $2::text[], $3::text[]) AS moved(id, path, checksum) WHERE "asset"."id" = moved.id`,
          [
            batch.map((file) => file.id),
            batch.map((file) => file.path),
            batch.map((file) => createHash('sha1').update(`path:${file.path}`).digest('hex')),
          ],
        );
        await database.query(
          `UPDATE "asset_file" SET "path" = $2::text || substr("path", 3)
            WHERE "assetId" = ANY($1::uuid[]) AND "type" = 'sidecar' AND upper(left("path", 2)) = $3`,
          [batch.map((file) => file.id), to, from],
        );
      }

      const { rows: folders } = await database.query('SELECT "id", "path" FROM "folder" WHERE "libraryId" = $1', [id]);
      const ids = folders.filter((folder) => isMoved(folder.path) || moved.includes(`${folder.path}/`)).map((folder) => folder.id);
      await database.query(
        `UPDATE "folder" SET "path" = $2::text || substr("path", 3), "name" = CASE WHEN upper("name") = $3 THEN $2::text ELSE "name" END
          WHERE "id" = ANY($1::uuid[])`,
        [ids, to, from],
      );
    }
    await database.query('COMMIT');
  } catch (error) {
    await database.query('ROLLBACK');
    throw error;
  }
};
