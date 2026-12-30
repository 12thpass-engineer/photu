<script lang="ts">
  import AppDownloadModal from '#lib/modals/AppDownloadModal.svelte';
  import { createPreloadedQuery } from '#lib/queries/client.ts';
  import { getUserConfigQuery } from '#lib/queries/config-user.query.ts';
  import { Route } from '#lib/route.ts';
  import { Icon, Text, modalManager } from '@immich/ui';
  import {
    mdiCellphoneArrowDownVariant,
    mdiContentDuplicate,
    mdiCrosshairsGps,
    mdiImageSizeSelectLarge,
  } from '@mdi/js';
  import { t } from 'svelte-i18n';

  const query = createPreloadedQuery(getUserConfigQuery);
  const { machineLearning } = $derived(query.data);

  const links = $derived([
    ...(machineLearning.enabled && machineLearning.clip.enabled && machineLearning.duplicateDetection.enabled
      ? [{ href: Route.duplicatesUtility(), icon: mdiContentDuplicate, label: $t('review_duplicates') }]
      : []),
    { href: Route.largeFileUtility(), icon: mdiImageSizeSelectLarge, label: $t('review_large_files') },
    { href: Route.geolocationUtility(), icon: mdiCrosshairsGps, label: $t('manage_geolocation') },
  ]);
</script>

<div class="rounded-3xl border border-gray-300 pt-1 pb-6 dark:border-immich-dark-gray dark:text-white">
  <Text size="tiny" color="muted" fontWeight="medium" class="p-4">{$t('organize_your_library')}</Text>

  {#each links as link (link.href)}
    <a href={link.href} class="flex w-full items-center gap-4 p-4 hover:bg-gray-100 dark:hover:bg-immich-dark-gray">
      <span><Icon icon={link.icon} class="text-primary" size="24" /> </span>
      {link.label}
    </a>
  {/each}
</div>
<br />
<div class="rounded-3xl border border-gray-300 pt-1 pb-6 dark:border-immich-dark-gray dark:text-white">
  <Text size="tiny" color="muted" fontWeight="medium" class="p-4">{$t('download')}</Text>

  <button
    type="button"
    onclick={() => modalManager.show(AppDownloadModal, {})}
    class="flex w-full items-center gap-4 p-4 hover:bg-gray-100 dark:hover:bg-immich-dark-gray"
  >
    <span>
      <Icon icon={mdiCellphoneArrowDownVariant} class="text-immich-primary dark:text-immich-dark-primary" size="24" />
    </span>
    {$t('app_download_links')}
  </button>
</div>
