<script lang="ts">
  import { CONSTANTS } from 'src/constants';
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import { getSheetContext } from 'src/sheets/sheet-context.svelte';
  import type {
    ActorAbilityContextEntry,
    CharacterSheetQuadroneContext,
    NpcSheetQuadroneContext,
    VehicleSheetQuadroneContext,
  } from 'src/types/types';
  import { settings } from 'src/settings/settings.svelte';
  import { getModifierData } from 'src/utils/formatting';
  import { tick } from 'svelte';
  import ProficiencyCycle from '../parts/ProficiencyCycle.svelte';

  type Props = {
    ability: ActorAbilityContextEntry;
    onScoreChanged?: (newValue: number) => Promise<void>;
  };
  let { ability, onScoreChanged }: Props = $props();
  let context = $derived(
    getSheetContext<
      | CharacterSheetQuadroneContext
      | NpcSheetQuadroneContext
      | VehicleSheetQuadroneContext
    >(),
  );

  const unlocked = $derived(context.unlocked);
  const disabled = $derived(!context.owner);

  const swapAbilityScoreAndBonusEnabled = $derived(
    settings.value.swapAbilityScoreAndBonus,
  );

  const localize = FoundryAdapter.localize;

  const sourceValue = $derived(ability.source?.value ?? ability.value);

  const mod = $derived(getModifierData(ability.mod));
  const save = $derived(getModifierData(ability.save.value));

  const uniqueId = foundry.utils.randomID();

  const abilityInputId = $derived(`ability-score-${ability.key}-${uniqueId}`);

  const scoreSectionTooltip = $derived(
    localize('DND5E.ABILITY.SECTIONS.Score', { ability: ability.label }),
  );

  const abilityCheckTooltip = $derived(
    localize('DND5E.AbilityPromptTitle', { ability: ability.label }),
  );

  const savingThrowTooltip = $derived(
    localize('DND5E.SavingThrowRoll', { ability: ability.label }),
  );

  const primaryTooltip = $derived(
    swapAbilityScoreAndBonusEnabled ? scoreSectionTooltip : abilityCheckTooltip,
  );

  const secondaryTooltip = $derived(
    swapAbilityScoreAndBonusEnabled ? abilityCheckTooltip : scoreSectionTooltip,
  );

  let configButtonTooltip = $derived(
    localize('DND5E.AbilityConfigure', { ability: ability.label }),
  );

  async function onScoreChange(
    event: Event & { currentTarget: HTMLInputElement },
  ) {
    let value = +event.currentTarget.value;

    let isValid = !isNaN(value);

    if (isValid) {
      event.currentTarget.blur();
      await onScoreChanged?.(value);
      return;
    }

    event.currentTarget.value = sourceValue.toString();
  }

  let editingScore = $state(false);

  async function onScoreInputFocused(
    ev: Event & { currentTarget: HTMLInputElement },
  ) {
    await tick();
    ev.currentTarget.select();
    editingScore = true;
  }

  async function onScoreInputBlurred(
    ev: Event & { currentTarget: HTMLInputElement },
  ) {
    editingScore = false;
  }
</script>

<div
  class={[
    'ability',
    'aux-config',
    ability.key,
    {
      'has-proficiency':
        ability.proficient === CONSTANTS.PROFICIENCY_PROFICIENT,
    },
  ]}
  data-tidy-sheet-part="ability-container"
>
  <div
    class={[
      'ability-bonus-container',
      { proficient: ability.proficient === CONSTANTS.PROFICIENCY_PROFICIENT },
    ]}
    data-tidy-sheet-part="ability-mod-container"
  >
    {#if swapAbilityScoreAndBonusEnabled}
      <!-- Swapped: score display at top; editing via overlay input -->
      {#if unlocked}
        <label
          class="button-borderless ability-roll-button modifier-swapped"
          for={abilityInputId}
          data-tooltip={primaryTooltip}
          data-tidy-sheet-part="ability-score"
        >
          <span class="ability-abbr color-text-gold">{ability.abbr}</span>
          <span class="ability-label-container">
            <span
              class="value bonus font-data-xlarge color-text-default"
              data-tidy-sheet-part="ability-value">{ability.value}</span
            >
          </span>
        </label>
      {:else}
        <div
          class="button-borderless ability-roll-button modifier-swapped"
          data-tooltip={primaryTooltip}
          data-tidy-sheet-part="ability-score"
        >
          <span class="ability-abbr color-text-gold">{ability.abbr}</span>
          <span class="ability-label-container">
            <span
              class="value bonus font-data-xlarge color-text-default"
              data-tidy-sheet-part="ability-value">{ability.value}</span
            >
          </span>
        </div>
      {/if}
    {:else}
      <!-- Default: ability check roller at top -->
      <button
        type="button"
        data-action="roll"
        data-type="ability"
        data-ability={ability.key}
        data-tooltip={primaryTooltip}
        class="button-borderless ability-roll-button"
        data-tidy-sheet-part="ability-roller"
        data-has-roll-modes
        {disabled}
      >
        <span class="ability-abbr color-text-gold">{ability.abbr}</span>
        <span class="ability-label-container">
          <span
            class="modifier font-label-xlarge color-text-lightest"
            data-tidy-sheet-part="ability-mod">{mod.sign}</span
          >
          <span
            class="value bonus font-data-xlarge color-text-default"
            data-tidy-sheet-part="ability-value">{mod.value}</span
          >
        </span>
      </button>
    {/if}
    {#if unlocked}
      <input
        id={abilityInputId}
        type="text"
        value={sourceValue}
        class={[
          'ability-score-input',
          'uninput',
          { ['editing-score']: editingScore },
        ]}
        data-tooltip={ability.label}
        onchange={onScoreChange}
        onfocus={(ev) => onScoreInputFocused(ev)}
        onblur={(ev) => onScoreInputBlurred(ev)}
        data-tidy-sheet-part="ability-score-input"
      />
    {/if}
    {#if unlocked && editingScore}
      <span class="editing-score-label font-label-medium color-text-default">
        {localize('TIDY5E.ACTOR.Ability.Action.EditScore')}
      </span>
    {/if}
  </div>
  <div
    class={[
      'ability-score-container',
      { 'modifier-swapped': swapAbilityScoreAndBonusEnabled },
    ]}
  >
    {#if swapAbilityScoreAndBonusEnabled}
      <!-- Swapped: modifier roller in the middle -->
      <button
        type="button"
        data-action="roll"
        data-type="ability"
        data-ability={ability.key}
        data-tooltip={secondaryTooltip}
        class={[
          'button-borderless ability-score modifier-swapped',
          { invisible: editingScore },
        ]}
        data-tidy-sheet-part="ability-roller"
        data-has-roll-modes
        {disabled}
      >
        <span
          class="modifier font-default-large color-text-lightest"
          data-tidy-sheet-part="ability-mod">{mod.sign}</span
        >
        <span
          class="font-label-large color-text-default"
          data-tidy-sheet-part="ability-value">{mod.value}</span
        >
        {#if !unlocked && ability.proficient === CONSTANTS.PROFICIENCY_PROFICIENT}
          <span class="ability-proficiency-indicator"></span>
        {/if}
      </button>
    {:else if unlocked}
      <label
        class={['ability-score', { invisible: editingScore }]}
        data-tooltip={secondaryTooltip}
        for={abilityInputId}
        data-tidy-sheet-part="ability-score"
      >
        <span class="font-title-small color-text-default">{ability.value}</span>
      </label>
    {:else}
      <span
        class={['ability-score', { invisible: editingScore }]}
        data-tooltip={secondaryTooltip}
        data-tidy-sheet-part="ability-score"
      >
        <span class="font-title-small color-text-default">{ability.value}</span>
        {#if ability.proficient === CONSTANTS.PROFICIENCY_PROFICIENT}
          <span class="ability-proficiency-indicator"></span>
        {/if}
      </span>
    {/if}

    {#if !disabled}
      <button
        aria-label={configButtonTooltip}
        type="button"
        class={[
          'button button-borderless button-icon-only button-config aux-config-target',
          { invisible: editingScore },
          { hidden: !unlocked },
        ]}
        data-tooltip
        data-action="showConfiguration"
        data-config="ability"
        data-ability={ability.key}
        data-tidy-sheet-part="ability-configuration-control"
      >
        <i class="fas fa-cog"></i>
      </button>
    {/if}
  </div>
  <div class="ability-save-container">
    {#if unlocked && !disabled}
      <ProficiencyCycle
        class="ability-proficiency-toggle"
        actor={context.actor}
        aria-label={localize(ability.hover)}
        data-tooltip=""
        {disabled}
        path="system.abilities.{ability.key}.proficient"
        type="ability"
        value={ability.source?.proficient ?? 0}
      />
    {/if}
    <button
      type="button"
      aria-label={savingThrowTooltip}
      data-tooltip={savingThrowTooltip}
      class={[
        'button-borderless ability-save flexrow',
        'saving-throw',
        { invisible: editingScore },
      ]}
      data-action="roll"
      data-type="ability"
      data-ability={ability.key}
      data-tidy-sheet-part="ability-save-roller"
      data-has-roll-modes
      {disabled}
    >
      <span class="modifier font-label-medium color-text-lightest"
        >{save.sign}</span
      >
      <span class="value save font-data-medium color-text-default"
        >{save.value}</span
      >
      <span class="icon"><i class="fas fa-shield-heart"></i></span>
    </button>
  </div>
</div>
