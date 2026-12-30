<script lang="ts">
  import { authManager } from '#lib/managers/auth-manager.svelte.ts';
  import PurchaseInfo from './PurchaseInfo.svelte';
  import ResourceUsage from './ResourceUsage.svelte';
  import ServerStatus from './ServerStatus.svelte';
  import StorageSpace from './StorageSpace.svelte';
</script>

<div class="ms-4 mt-auto overflow-hidden rounded-lg">
  {#if authManager.user.isAdmin}
    <ResourceUsage />
  {/if}
  <StorageSpace />
</div>

<PurchaseInfo />

<div class="mt-2 mb-6">
  <ServerStatus />
</div>
