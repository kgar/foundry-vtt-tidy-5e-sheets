<script lang="ts">
  import AntimagicWarning from 'src/sheets/quadrone/shared/AntimagicWarning.svelte';
  import TextInputQuadrone from 'src/components/inputs/TextInputQuadrone.svelte';
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import { getGroupSheetQuadroneContext } from 'src/sheets/sheet-context.svelte';
  import type { ActorSpeedSenseEntryContext } from 'src/types/types';
  import type { ClassValue } from 'svelte/elements';
  import { CONSTANTS } from 'src/constants';

  let context = $derived(getGroupSheetQuadroneContext());

  const localize = FoundryAdapter.localize;

  let isEditingXp = $state(false);
  let xpInputRef: TextInputQuadrone | undefined = $state();

  $effect(() => {
    if (isEditingXp && xpInputRef) {
      xpInputRef.selectText();
    }
  });

  let memberCount = $derived(context.system.members.length);
  let charactersOnly = $derived(
    context.memberContext.character.length === context.system.members.length,
  );

  let xpPool = $derived(context.system.details.xp.value);

  let totalCurrency = $derived.by(() =>
    context.sheet.getDefaultCurrencySummary(context.actor),
  );

  // Non-land primary vehicles set their own speed and we can't adjust pace.
  let showPace = $derived(
    context.travel.paceAvailable && !!context.travel.currentPace,
  );

  let travelSpeeds = $derived(
    [
      { key: 'land', label: 'DND5E.TRAVEL.Type.Land' },
      { key: 'air', label: 'DND5E.TRAVEL.Type.Air' },
      { key: 'water', label: 'DND5E.TRAVEL.Type.Water' },
    ]
      .map((type) => ({ ...type, value: context.travel.paceValues[type.key] }))
      .filter((type) => type.value > 0),
  );

  let primaryVehicleLabel = $derived(
    context.actor.system.primaryVehicle
      ? `${localize('DND5E.Group.Vehicle.Primary.label')} - ${context.actor.system.primaryVehicle.name}`
      : undefined,
  );
</script>

{#snippet speedSenseSummary(
  speed: ActorSpeedSenseEntryContext,
  clsx?: ClassValue,
  hide?: ClassValue,
)}
  <span class={[clsx, hide]}>
    <span class="color-text-gold font-label-medium">{speed.label}</span>
    <span class="color-text-default font-data-medium">{speed.value}</span>
    <span class="color-text-lighter font-label-medium">{speed.units}</span>
  </span>
{/snippet}

<!-- Group subtitle, member info -->
<div class="actor-subtitle separated-list" data-tidy-sheet-part="subtitle-row">
  <AntimagicWarning variant="subtitle" />
  {#if !charactersOnly && context.memberContext.character.length > 0}
    <span
      class="members"
      role="button"
      tabindex="0"
      onclick={() => context.sheet.selectTab(CONSTANTS.TAB_MEMBERS)}
    >
      <span class="color-text-gold font-label-medium"
        >{context.memberContext.character.length > 1
          ? localize('TYPES.Actor.characterPl')
          : localize('TYPES.Actor.character')}</span
      >
      <span class="color-text-default font-data-medium"
        >{context.memberContext.character.length}</span
      >
    </span>
    <div class="divider-dot"></div>
  {/if}
  <span
    class="members"
    role="button"
    tabindex="0"
    onclick={() => context.sheet.selectTab(CONSTANTS.TAB_MEMBERS)}
  >
    <span class="color-text-gold font-label-medium"
      >{memberCount > 1
        ? localize('DND5E.Group.Member.other')
        : localize('DND5E.Group.Member.one')}</span
    >
    <span class="color-text-default font-data-medium">{memberCount}</span>
  </span>
  <div class="divider-dot"></div>
  <span
    class="average-level"
    role="button"
    tabindex="0"
    onclick={() => context.sheet.selectTab(CONSTANTS.TAB_MEMBERS)}
  >
    <span class="color-text-gold font-label-medium"
      >{localize('DND5E.LevelAvg')}</span
    >
    <span class="color-text-default font-data-medium"
      >{context.actor.system.level}</span
    >
  </span>
  {#if totalCurrency !== null}
    <div class="divider-dot"></div>
    <span
      class="money"
      role="button"
      tabindex="0"
      onclick={() => context.sheet.selectTab(CONSTANTS.TAB_ACTOR_INVENTORY)}
    >
      <i class="currency {context.defaultCurrency.key}"></i>
      <span class="color-text-default font-data-medium"
        >{FoundryAdapter.formatNumber(Math.round(totalCurrency))}</span
      >
    </span>
  {/if}
  {#if context.enableXp && (xpPool > 0 || context.unlocked)}
    <div class="divider-dot"></div>
    <span class="xp-pool flexrow">
      <span class="label font-label-medium color-text-gold flexshrink"
        >{localize('DND5E.ExperiencePoints.Pool')}</span
      >
      {#if context.unlocked}
        <TextInputQuadrone
          document={context.document}
          field="system.details.xp.value"
          value={context.system.details.xp.value}
          class="uninput xp-value"
        />
      {:else}
        <span class="label font-label-medium color-text-default flexshrink"
          >{FoundryAdapter.formatNumber(context.system.details.xp.value)}</span
        >
      {/if}
    </span>
  {/if}
</div>

<div
  class="actor-subtitle separated-list group-speeds {showPace ? '' : 'no-pace'}"
  data-tidy-sheet-part="subtitle-row"
>
  {#if showPace}
    <div class="span separated-list travel-pace">
      <button
        class="button button-borderless button-icon-only"
        onclick={() => context.sheet.changePace(-1)}
        disabled={context.travel.speed === 1}
      >
        <i
          class="{context.travel.speed === 1
            ? 'fa-regular '
            : 'fa-solid'} fa-backward"
        ></i>
      </button>
      <i
        class="fa-solid color-text-gold {context.travel.speed === 1
          ? 'fa-gauge-simple-min'
          : context.travel.speed === 2
            ? 'fa-gauge-simple'
            : 'fa-gauge-simple-max'}"
      ></i>
      <button
        class="button button-borderless button-icon-only"
        onclick={() => context.sheet.changePace(1)}
        disabled={context.travel.speed === 3 || context.travel.slowed}
      >
        <i
          class="{context.travel.speed === 3
            ? 'fa-regular '
            : 'fa-solid'} fa-forward"
        ></i>
      </button>
      <div>
        <span class="font-label-medium color-text-gold">
          {localize('DND5E.TRAVEL.Label')}
        </span>
        <span class="label font-label-medium color-text-default flexshrink">
          {context.travel.currentPace.config.label}
        </span>
        {#if context.travel.slowed}
          <i
            class="fa-solid fa-triangle-exclamation slowed"
            data-tooltip={localize('DND5E.TRAVEL.Slowed.Group')}
            aria-label={localize('DND5E.TRAVEL.Slowed.Group')}
          ></i>
        {/if}
      </div>
    </div>
  {/if}
  {#each travelSpeeds as travelSpeed, index (travelSpeed.key)}
    {#if index > 0 || showPace}
      <div class="divider-dot"></div>
    {/if}
    <span class="speed">
      <span class="color-text-gold font-label-medium"
        >{localize(travelSpeed.label)}</span
      >
      <span class="color-text-default font-data-medium"
        >{travelSpeed.value}</span
      >
      <span class="color-text-lighter font-label-medium"
        >{context.travel.units.label}</span
      >
    </span>
  {/each}
  {#if primaryVehicleLabel}
    <i
      class="fa-solid fa-circle-star color-text-gold primary-vehicle"
      data-tooltip={primaryVehicleLabel}
      aria-label={primaryVehicleLabel}
    ></i>
  {/if}
  {#if context.unlocked}
    <span class="config-speeds">
      <button
        aria-label={localize('DND5E.MOVEMENT.Action.Configure')}
        type="button"
        class={[
          'button button-borderless button-icon-only button-config flexshrink',
        ]}
        data-action="showConfiguration"
        data-config="movement"
        data-tidy-sheet-part="ability-configuration-control"
      >
        <i class="fas fa-cog"></i>
      </button>
    </span>
  {/if}
</div>
