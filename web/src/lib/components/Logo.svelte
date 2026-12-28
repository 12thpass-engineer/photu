<script lang="ts">
  interface Props {
    variant?: 'icon' | 'inline';
    size?: 'tiny' | 'small' | 'medium' | 'large' | 'giant';
    class?: string;
  }

  let { variant = 'icon', size = 'medium', class: className = '' }: Props = $props();

  const heights = { tiny: 'h-8', small: 'h-10', medium: 'h-12', large: 'h-16', giant: 'h-24' };
  const source = $derived(size === 'tiny' || size === 'small' ? '/icon-small.svg' : '/icon.svg');
</script>

<span class={['inline-flex items-center gap-2', heights[size], className]}>
  <img src={source} alt={variant === 'icon' ? 'Photu' : ''} class="aspect-square h-full" />
  {#if variant === 'inline'}
    <span class="text-2xl font-bold text-primary">Photu</span>
  {/if}
</span>
