<script lang="ts">
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import type { ClassValue } from 'svelte/elements';

  type Props = {
    value: number;
    max: number;
    class?: ClassValue;
    unit?: string;
  };

  const { value, max, class: cssClass, unit }: Props = $props();

  const pct = $derived(!max ? 0 : getPct());

  function getPct() {
    return Math.min((value / max) * 100, 100);
  }

  const localize = FoundryAdapter.localize;
</script>

<div
  class="meter progress theme-dark"
  role="meter"
  aria-valuemin="0"
  aria-valuenow={pct}
  aria-valuetext={value?.toString()}
  aria-valuemax={max}
  style="--bar-percentage: {pct}%"
  data-tooltip={localize(unit ?? '')}
>
  <div class="label">
    <span class="flexrow counter">
      <span class="value font-label-medium">{value}</span><span
        class="separator">/</span
      ><span class="max font-default-medium">{max}</span>
      {#if unit}
        <span class="units font-default-medium color-text-lighter lowercase"
          >{localize(unit)}</span
        >
      {/if}
    </span>
  </div>
</div>
