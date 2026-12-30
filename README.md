<img src="windows/images/logo.png" width="128" alt="The Photu logo" />

# Photu: your own photo server on Windows

**Next, next, next, and your PC is a private photo server.** No Docker, no separate server, no monthly fee.

Photu is built on the open-source photo server [Immich](https://github.com/immich-app/immich). It is packed as a normal Windows app, with extra features for people who already have folders full of photos.

### [Download for Windows](https://github.com/12thpass-engineer/photu/releases/latest/download/Photu-Setup.exe)

Free, and you don't need a GitHub account. [What's in this version](https://github.com/12thpass-engineer/photu/releases/latest)

> **This is a test version.** Try it with copies of your photos first, and always keep a backup on another drive.

![The app while it runs: the address for your phone, and what it uses of the PC](windows/images/6-home.png)

_The pictures on this page show example data._

## What you need

|              | At least                              | Better          |
| ------------ | ------------------------------------- | --------------- |
| Windows      | Windows 10 (version 1903) or 11, 64-bit | Windows 11    |
| Processor    | 2 cores                               | 4 cores         |
| Memory       | 6 GB                                  | 8 GB or more    |
| Free space   | 10 GB, plus room for your photos      | An SSD          |

A graphics card is optional. It makes converting videos faster.

## Install it

1. **[Download the installer](https://github.com/12thpass-engineer/photu/releases/latest/download/Photu-Setup.exe)** and open it.
2. Windows may say **"Windows protected your PC"**, because the installer isn't signed yet. Choose **More info**, then **Run anyway**. The release page has a checksum if you want to verify your download.
3. Follow the installer. It doesn't need an administrator password.

## Set it up

### 1. It checks your PC

You see at once whether your PC can run it, and what would make it faster.

![The hardware check](windows/images/1-check.png)

### 2. Add the photo folders you already have

Your photos are shown from where they are. **Nothing is copied or moved**, and folders are read-only unless you change that.

![Adding a folder that already has photos](windows/images/2-folders.png)

### 3. Choose where new photos go, and how much space they get

Photos from phones, previews and the database all go in one folder, and all of it counts toward your limit. At the limit, backups stop and nothing is deleted.

![The storage limit](windows/images/3-storage.png)

### 4. Encrypt it, if you want

An optional vault encrypts new photos, previews and the database. You choose whether it opens by itself or asks for a password every time.

**Save the recovery key somewhere other than this PC.** If you lose both the password and the key, nobody can get your photos back.

![The optional vault](windows/images/4-encryption.png)

### 5. Decide how much of your PC it may use

Set a limit for the processor, the memory and the graphics card, so your PC stays usable.

![Limits for the processor, memory and graphics card](windows/images/5-performance.png)

### 6. Connect your phone

1. Install the **Immich** app from the App Store or Google Play.
2. Connect the phone to the same Wi-Fi as your PC.
3. Type the address that the app shows on its home page.

If Windows blocks the phone, the home page tells you what to press.

## What this version adds

| Feature                         | What it does                                                                                       |
| ------------------------------- | -------------------------------------------------------------------------------------------------- |
| **A normal Windows app**        | Installs in a few clicks. Runs beside the clock if you want, and stops completely when you close it |
| **Your existing folders**       | Shows photos from where they are, without copying them                                             |
| **Folders on the website**      | Make, rename, move and delete real folders from the browser, only where you allow changes          |
| **Sharing a folder**            | Share a whole folder with someone, without making an album. You choose what they may do            |
| **Albums from folders**         | Turn one or many folders into albums at once                                                       |
| **No double copies**            | A photo from your phone that is already in a connected folder isn't stored again                   |
| **One storage folder**          | Everything is in one place, with one limit. A new installation finds it again                      |
| **External drives**             | Keep the library on a USB drive. Photu doesn't start without it, and finds it again if Windows changes its letter |
| **AI features**                 | Optional download: search by what is in a photo, find duplicates, read text in pictures, and find faces if you want |
| **Encrypted vault**             | Optional, with a password and a recovery key                                                       |
| **Resource limits**             | Limits for the processor, memory and graphics card, and a live view of what is used                |
| **Locked settings**             | Only the admin can see or change them                                                              |

Phone backup, timeline, map, albums, sharing links and much more come from Immich itself.

## Good to know

- **On your phone, use the Immich app.** Photu has no phone app of its own; the Immich app works with it.
- **Your PC has to be on** for phones and browsers to connect.
- **It works on your home network.** Reaching it from outside isn't included.
- **It is not a backup by itself.** If that drive fails, the photos on it are gone.
- **Emptying the trash deletes real files** in connected folders where you allowed changes.
- **AI features are optional** and off until you turn them on. The first time, they can slow your PC down for hours. The face model comes from [InsightFace](https://github.com/deepinsight/insightface) and is allowed for **non-commercial research purposes only**.
- Not tried on many PCs yet: the encrypted vault, the graphics card limit and a library on a USB drive.
- **Close Photu before you unplug its drive.**
- Folders you connected are not encrypted by the vault.

## Where it comes from

Almost everything here is the work of the [Immich](https://github.com/immich-app/immich) team and its contributors. Photu packs Immich 4.0.1 for Windows, and has changed and added to it since December 2026. Most of those changes were written with the help of AI.

**Photu is not Immich. It is not made, checked or supported by the Immich team**, so please don't ask them for help with it. The Immich name and logo belong to their owners, and Photu uses its own. If you like Immich, [support its makers](https://buy.immich.app).

- **Licence:** [GNU AGPL v3](LICENSE), the same as Immich. You may use, study, share and change it, under that licence.
- **Source code:** all of it is here. The Windows part is in the [`windows`](windows) folder.
- **Other programs inside:** see the [list with their licences](windows/THIRD-PARTY.md).
