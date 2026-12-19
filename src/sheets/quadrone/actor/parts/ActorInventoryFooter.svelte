<script lang="ts">
  import NumberInputQuadrone from 'src/components/inputs/NumberInputQuadrone.svelte';
  import TextInputQuadrone from 'src/components/inputs/TextInputQuadrone.svelte';
  import { CONSTANTS } from 'src/constants';
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import { getSheetContext } from 'src/sheets/sheet-context.svelte';
  import type {
    CharacterSheetQuadroneContext,
    GroupSheetQuadroneContext,
    NpcSheetQuadroneContext,
  } from 'src/types/types';
  import AttunementSummaryTooltip from 'src/tooltips/AttunementSummaryTooltip.svelte';
  import type { Item5e } from 'src/types/item.types';
  import type { ClassValue } from 'svelte/elements';
  import { InputAttachments } from 'src/attachments/input-attachments.svelte';
  import CompendiumBrowseButton from 'src/components/buttons/CompendiumBrowseButton.svelte';

  interface Props {
    class?: ClassValue;
    useAttunement: boolean;
    showActions?: boolean;
  }

  let { class: classValue, useAttunement, showActions = true }: Props = $props();

  let context =
    $derived(
      getSheetContext<
        | CharacterSheetQuadroneContext
        | NpcSheetQuadroneContext
        | GroupSheetQuadroneContext
      >(),
    );

  const localize = FoundryAdapter.localize;

  function onAddClicked() {
    context.actor.sheet._addDocument({
      tabId: CONSTANTS.TAB_ACTOR_INVENTORY,
    });
  }

  let attunedItems = $derived(
    context.actor.items
      .filter((i: Item5e) => i.system.attuned)
      .sort((a: Item5e, b: Item5e) =>
        a.name.localeCompare(b.name, game.i18n.lang),
      ),
  );

  let attunementSummaryTooltip = $state<AttunementSummaryTooltip>();
  let overattuned = $derived(
    context.actor.system.attributes.attunement.value >
      context.actor.system.attributes.attunement.max,
  );

  let attuned = $derived(context.system.attributes.attunement.value > 0);
</script>

{#if useAttunement}
  <AttunementSummaryTooltip
    bind:this={attunementSummaryTooltip}
    sheetDocument={context.document}
    {attunedItems}
  />
{/if}

<!-- should we use `<footer>`? We'd need to ensure an appropriate ancestor `<section>` -->
<div class={['sheet-footer', 'flexrow', 'inventory-footer', classValue]}>
  {#if useAttunement}
    <div class="footer-content-left flexrow flexshrink">
      <div
        class={[
          'attunement-tracker flexshrink',
          { overattuned: overattuned },
          { attuned: attuned },
          { 'pill pill-medium interactive': !context.unlocked },
          { flexrow: context.unlocked },
        ]}
        role="region"
        data-tooltip-direction="UP"
        onmouseover={(ev) => attunementSummaryTooltip?.tryShow(ev)}
        onfocus={(ev) => attunementSummaryTooltip?.tryShow(ev)}
      >
        <i
          class={`fa-sun ${attuned ? 'fas highlighted color-icon-theme-highlight' : 'far color-text-lighter'}`}
        ></i>
        <span class="value font-data-medium"
          >{context.system.attributes.attunement.value}</span
        >
        <span class="separator">/</span>
        {#if context.unlocked}
          <NumberInputQuadrone
            document={context.actor}
            field="system.attributes.attunement.max"
            value={context.system.attributes.attunement.max}
            class="max"
            step="1"
            min="0"
          />
        {:else}
          <span class="max font-label-medium">
            {context.system.attributes.attunement.max}
          </span>
        {/if}
        <span class="font-label-medium color-text-lighter">
          {localize('DND5E.Attuned')}
        </span>
      </div>
    </div>
  {/if}

  <div class="currency-container flexrow flex1">
    {#each context.currencies as currency (currency.key)}
      <label class="input-group">
        <i class="currency {currency.key}" aria-label={currency.key}></i>
        <input
          type="text"
          id="{context.document.id}-system.currency.{currency.key}"
          class="currency-item uninput currency-{currency.key}"
          data-name="system.currency.{currency.key}"
          inputmode="numeric"
          data-dtype="Number"
          {@attach InputAttachments.selectOnFocus}
          placeholder="0"
          value={currency.value}
          disabled={!context.editable}
        />
        <span class="denomination {currency.key}" data-denom={currency.key}>
          {currency.abbr}
        </span>
      </label>
    {/each}
  </div>

  {#if context.editable && showActions}
    <div class="footer-content-right flexrow flexshrink">
      <!-- svelte-ignore a11y_missing_attribute -->
      <a
        aria-label={localize('DND5E.CurrencyManager.Title')}
        class={[
          'button button-icon-only currency-conversion flexshrink',
          { disabled: !context.editable },
        ]}
        data-action="currency"
        data-tooltip
      >
        <i class="fas fa-database"></i>
      </a>

      <!-- TODO: Custom Inventory Footer Buttons Here -->

      <CompendiumBrowseButton
        class="button-primary flexshrink"
        sheetDocument={context.actor}
        tabId={CONSTANTS.TAB_ACTOR_INVENTORY}
        iconOnly
      />
      <!-- svelte-ignore a11y_missing_attribute, a11y_click_events_have_key_events -->
      <a
        aria-label={localize('DND5E.ItemCreate')}
        role="button"
        tabindex="0"
        data-tooltip
        class="button button-icon-only button-primary item-create flexshrink"
        onclick={onAddClicked}
        {@attach InputAttachments.triggerClickOnKeydown}
      >
        <i class="fas fa-plus"></i>
      </a>
    </div>
  {/if}
</div>
