<script lang="ts">
  import { getContainerOrItemSheetContextQuadrone } from 'src/sheets/sheet-context.svelte';
  import ItemImageBorder from './ItemImageBorder.svelte';
  import { TidyFlags } from 'src/foundry/TidyFlags';
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import PillSwitch from 'src/components/toggles/PillSwitch.svelte';
  import { SectionSelectorApplication } from 'src/applications/section-selector/SectionSelectorApplication.svelte';
  import { SheetSections } from 'src/features/sections/SheetSections';
  import type { Snippet } from 'svelte';
  import { CONSTANTS } from 'src/constants';
  import { isNil } from 'src/utils/data';
  import type { ClassValue } from 'svelte/elements';
  import { ItemContext } from 'src/features/item/ItemContext';
  import { coalesce } from 'src/utils/formatting';
  import TextInputQuadrone from 'src/components/inputs/TextInputQuadrone.svelte';
  import { InputAttachments } from 'src/attachments/input-attachments.svelte';
  import { Rarity } from 'src/features/rarity/Rarity';

  let context = $derived(getContainerOrItemSheetContextQuadrone());

  const localize = FoundryAdapter.localize;

  interface Props {
    belowStateSwitches?: Snippet;
    aboveCustomSections?: Snippet;
    identifierPills?: Snippet<[Snippet]>;
    /** Include the item properties list above the custom sections controls. Default: true */
    includeSidebarProperties?: boolean;
  }

  let {
    belowStateSwitches,
    aboveCustomSections,
    identifierPills = defaultIdentifierPills,
    includeSidebarProperties = true,
  }: Props = $props();

  const unidentified = $derived(context.system.identified === false);

  // Hide mechanical details from players, and from GMs in view mode, until the item is identified.
  let concealDetails = $derived(
    unidentified && !FoundryAdapter.isInGmEditMode(context.document),
  );

  // Facility Disrepair

  let facilityIsDisabled = $derived(context.system.disabled === true);

  // Spell Preparation

  let config = $derived(
    context.item.type === CONSTANTS.ITEM_TYPE_SPELL
      ? FoundryAdapter.getSpellMethodConfig(context.item)
      : undefined,
  );

  let spellPreparationText = $derived(
    config?.key && config.key !== CONSTANTS.SPELL_PREPARATION_METHOD_SPELL
      ? (CONFIG.DND5E.spellcasting[config.key]?.label ?? config.key)
      : '',
  );

  // Custom Sections

  let section = $derived(
    TidyFlags.section.get(context.item) ?? localize('COMMON.Default'),
  );

  let actionSection = $derived(
    TidyFlags.actionSection.get(context.item) ?? localize('COMMON.Default'),
  );

  let showCustomSections = $derived(
    SheetSections.itemSupportsCustomSections(context.item.type),
  );

  // Does rarity vary? Don't include unidentified items.
  // Derived from selectedRarities rather than a raw rarity count, so this can never claim
  // "varies" for rarities we have no color for — the gradient is built from the same array.
  let rarityVaries = $derived(
    !unidentified && (context.rarities?.selectedRarities.length ?? 0) > 1,
  );

  // The transform used here matches the math we use for the rarity text in the sidebar.
  let rarityTextGradient = $derived(
    rarityVaries
      ? Rarity.getRarityVariesGradient(context.rarities!.selectedRarities, {
          transform: (color) =>
            `oklch(from ${color} calc(l + 0.2) calc(c - 0.08) h)`,
        })
      : undefined,
  );

  // Only turn on the gradient if the rarity varies. (we send the ID to do it)
  let rarityBorderGradientId = $derived(
    rarityVaries ? `t5e-rarity-varies-${context.document.id}` : undefined,
  );

  // Taste the rainbow.
  let rarityVariesColors = $derived(
    rarityVaries
      ? context.rarities!.selectedRarities.map((key) =>
          Rarity.getRarityColorVariable(key),
        )
      : undefined,
  );

  // TODO: Consider a reusable function and also feeding it through item context for item sheets.
  let itemColorClasses = $derived<ClassValue>({
    disabled: unidentified && !FoundryAdapter.isInGmEditMode(context.document),
    rarity: !!context.rarities,
    unidentified,
    'rarity-varies': rarityVaries,
    [coalesce(context.rarities?.rarity?.slugify(), 'none')]:
      !unidentified && context.rarities,
    'spell-method': !isNil(config?.key),
    ['method-' + config?.key?.slugify()]: !isNil(config?.key),
  });

  let saveContext = $derived(ItemContext.getItemSaveContext(context.item));

  let offensePills: Snippet[] = $derived.by(() => {
    let result: Snippet[] = [];

    if (context.labels.toHit) {
      result.push(toHitPill);
    }

    if (saveContext?.dc) {
      result.push(savePill);
    }

    if (!isNil(context.labels.damages?.[0]?.label, '')) {
      result.push(damagePills);
    }

    return result;
  });

  let sidebarActivations = $derived(
    Object.values(context.item.labels.activations?.[0] ?? []).filter((x) => x),
  );

  let proficiencyPill = $derived(
    'proficient' in context.item.system
      ? CONFIG.DND5E.proficiencyLevels[
          context.item.system.prof?.multiplier || 0
        ]
      : null,
  );

  // Advancement Pills

  type ScaleValuePill = {
    title: string;
    value?: string;
    toCopy: string;
  };

  let scaleValues = $derived.by<ScaleValuePill[]>(() => {
    let actorRollData = context.item.actor?.getRollData();
    let scaleValues = context.item.advancement?.byType?.ScaleValue;

    if (scaleValues?.length) {
      return context.item.advancement.byType.ScaleValue.map((x: any) => {
        let formula = `@scale.${context.item.identifier}.${x.identifier}`;
        let value = actorRollData
          ? Roll.defaultImplementation.replaceFormulaData(
              formula,
              actorRollData,
            )
          : undefined;

        if (value === formula) {
          value = undefined;
        }

        return {
          title: x.name,
          value,
          toCopy: formula,
        } satisfies ScaleValuePill;
      });
    }

    return [];
  });

  // General Properties

  type SidebarProperty = {
    label: string;
    suppressed?: boolean;
    attributes?: Record<string, any>;
  };

  let sidebarProperties = $derived.by<SidebarProperty[]>(() => {
    if (!includeSidebarProperties) {
      return [];
    }

    let result: SidebarProperty[] = [];

    if (!isNil(proficiencyPill, '')) {
      result.push({ label: proficiencyPill });
    }

    if (!isNil(context.system.mastery, '')) {
      result.push({
        label:
          CONFIG.DND5E.weaponMasteries[context.system.mastery]?.label ??
          context.system.mastery,
        attributes: {
          'data-reference-tooltip': context.references.mastery,
        },
      });
    }

    let props =
      context.labels.properties
        ?.map((p: { abbr: string; label: string }) => ({
          label: p.label,
          suppressed: context.antimagic && p.abbr === 'mgc',
        }))
        .toSorted((a: SidebarProperty, b: SidebarProperty) =>
          a.label.localeCompare(b.label),
        ) ?? [];

    result.push(...props);

    return result;
  });
</script>

<aside class={['sidebar', 'theme-dark']}>
  <div>
    <div
      class={[
        'item-image-container',
        itemColorClasses,
        { disabled: facilityIsDisabled },
      ]}
    >
      <img
        class="item-image"
        src={context.item.img}
        alt={context.item.name}
        data-action={context.unlocked ? 'editImage' : 'showIcon'}
        data-edit={context.unlocked ? 'img' : null}
      />
      <ItemImageBorder
        gradientId={rarityBorderGradientId}
        gradientColors={rarityVariesColors}
      />
    </div>
    {#if context.rarities}
      <div class="item-rarity-container">
        <div
          class={['rarity', 'item-rarity-text', itemColorClasses]}
          style={rarityTextGradient
            ? `--t5e-rarity-gradient: ${rarityTextGradient}`
            : undefined}
        >
          {context.rarities.rarityLabel}
        </div>
      </div>
    {:else if !isNil(spellPreparationText, '')}
      <div class={['spell-method-text', itemColorClasses]}>
        {spellPreparationText}
      </div>
    {:else if facilityIsDisabled}
      <div class="image-subtitle disabled">
        {localize('DND5E.FACILITY.FIELDS.disabled.label')}
      </div>
    {/if}
  </div>

  <!-- Item States -->
  <ul class="pills stacked">
    {#if !isNil(context.system.hp?.max, 0)}
      {const effectiveHpValue = $derived(context.system.hp.value ?? 0)}
      {const effectiveHpMax = $derived(context.system.hp.max ?? 0)}
      {const pct = $derived(
        effectiveHpMax > 0 ? (effectiveHpValue / effectiveHpMax) * 100 : 0,
      )}
      <li>
        <span
          class={[
            'pill meter progress hit-points theme-dark',
            { empty: effectiveHpValue === 0 },
          ]}
          role="meter"
          aria-label={localize('DND5E.HitPoints')}
          aria-valuemin="0"
          aria-valuenow={pct}
          aria-valuetext={effectiveHpValue.toString()}
          aria-valuemax={effectiveHpMax}
          style="--bar-percentage: {pct.toFixed(0)}%;"
        >
          <span class="label">
            <TextInputQuadrone
              document={context.item}
              field="system.hp.value"
              value={effectiveHpValue}
              class="value font-weight-label uninput"
              selectOnFocus={true}
              enableDeltaChanges={true}
            />
            <!-- <span class="value font-weight-label">{effectiveHpValue ?? 0}</span> -->
            <span class="separator">/</span>
            <TextInputQuadrone
              document={context.item}
              field="system.hp.max"
              value={effectiveHpMax}
              class="max color-text-default uninput"
              selectOnFocus={true}
              enableDeltaChanges={true}
            />
            <!-- <span class="max color-text-default">{effectiveHpMax ?? 0}</span> -->
          </span>
        </span>
      </li>
    {/if}
    {#if 'equipped' in context.system && context.editable}
      {const checkedIconClass =
        'fas fa-hand-fist equip-icon fa-fw color-text-default'}
      {const uncheckedIconClass = 'far fa-hand fa-fw'}
      {const equipped = $derived(context.system.equipped)}
      <li>
        <PillSwitch
          checked={equipped}
          {checkedIconClass}
          {uncheckedIconClass}
          onchange={(ev) =>
            context.item.update({
              'system.equipped': ev.currentTarget?.checked,
            })}
          disabled={!context.editable}
        >
          {#if !context.editable && !equipped}
            {localize('DND5E.Unequipped')}
          {:else}
            {localize('DND5E.Equipped')}
          {/if}
        </PillSwitch>
      </li>
    {/if}
    {#if FoundryAdapter.isAttunementApplicable(context.item) && !unidentified}
      {const attuned = $derived(context.system.attuned)}
      <li>
        <PillSwitch
          checked={attuned}
          checkedIconClass="fas fa-sun equip-icon fa-fw"
          uncheckedIconClass="fas fa-sun equip-icon fa-fw"
          onchange={(ev) =>
            context.item.update({
              'system.attuned': ev.currentTarget?.checked,
            })}
          disabled={!context.editable}
        >
          {#if !attuned && !context.editable}
            {CONFIG.DND5E.attunementTypes[context.system.attunement] ??
              context.system.attunement}
          {:else}
            {localize('DND5E.Attuned')}
          {/if}
        </PillSwitch>
      </li>
    {/if}
    {#if 'identified' in context.system && context.unlocked && context.canIdentify}
      <li>
        <PillSwitch
          checked={context.system.identified}
          checkedIconClass="fas fa-search fa-fw"
          uncheckedIconClass="fas fa-search fa-fw"
          onchange={(ev) =>
            context.item.update({
              'system.identified': ev.currentTarget?.checked,
            })}
        >
          {localize('DND5E.Identified')}
        </PillSwitch>
      </li>
    {/if}
    {#each context.toggles as toggle}
      {const checked = $derived(
        toggle.active ||
          (!!toggle.field &&
            !!foundry.utils.getProperty(context.document, toggle.field)),
      )}
      <li>
        <PillSwitch
          {checked}
          checkedIconClass="{toggle.icon} fa-fw"
          uncheckedIconClass="{toggle.icon} fa-fw"
          onchange={async (ev) => {
            if (toggle.field) {
              context.item.update({
                [toggle.field]: ev.currentTarget?.checked,
              });
            }

            await toggle.onChange?.(context.document);
          }}
        >
          {localize(toggle.label)}
        </PillSwitch>
      </li>
    {/each}
    {#if context.item.actor && FoundryAdapter.canPrepareSpell(context.item)}
      {const spellIconClasses = $derived(
        FoundryAdapter.getSpellIcon(context.item),
      )}
      <li>
        <PillSwitch
          checked={context.system.prepared ==
            CONFIG.DND5E.spellPreparationStates.prepared.value}
          iconClass={spellIconClasses}
          onchange={(ev) => {
            let newValue = ev.currentTarget?.checked
              ? CONFIG.DND5E.spellPreparationStates.prepared.value
              : CONFIG.DND5E.spellPreparationStates.unprepared.value;

            context.item.update({
              'system.prepared': newValue,
            });
          }}
          disabled={!context.editable}
        >
          {#if !context.editable && !context.system.prepared}
            {localize('DND5E.SpellUnprepared')}
          {:else}
            {localize('DND5E.Prepared')}
          {/if}
        </PillSwitch>
      </li>
    {/if}
  </ul>

  {#if belowStateSwitches}
    {@render belowStateSwitches()}
  {/if}

  {#if !concealDetails}
    <!-- Activations -->
    {#if sidebarActivations.length}
      <div>
        <h4>{localize('DND5E.ACTIVITY.SECTIONS.Activation')}</h4>
        <ul class="pills stacked">
          {#each sidebarActivations as activation}
            {const activationText = $derived(
              activation?.toString().replace(/NaN/g, '—') ?? '',
            )}
            <li class="pill activation-pill">
              {activationText
                ? activationText.charAt(0).toUpperCase() +
                  activationText.slice(1)
                : ''}
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    <!-- Attack / Damage / Saves (Offense Pills) -->
    {#if offensePills.length}
      <div>
        <h4>
          {localize('DND5E.Attack')}/{localize('DND5E.Damage')}
        </h4>
        <ul class="pills stacked">
          {#each offensePills as pill}
            {@render pill()}
          {/each}
        </ul>
      </div>
    {/if}

    <!-- Scale Values -->
    {#if scaleValues.length}
      <div>
        <h4>
          {localize('DND5E.ADVANCEMENT.ScaleValue.Title')}
        </h4>

        <ul class="pills stacked">
          {#each scaleValues as scaleValue}
            <li>
              <!-- svelte-ignore a11y_missing_attribute -->
              <a
                role="button"
                tabindex="0"
                class="pill interactive centered wrapped copy-to-clipboard"
                data-action="copyValue"
                data-value={scaleValue.toCopy}
                {@attach InputAttachments.triggerClickOnKeydown}
              >
                {#if !context.item.actor}
                  {scaleValue.title}
                {:else}
                  <span class="centered text-normal">
                    {scaleValue.title}
                  </span>
                  {#if scaleValue.value !== undefined}
                    <span class="centered">
                      {scaleValue.value}
                    </span>
                  {:else}
                    <span class="centered text-normal color-text-disabled">
                      &mdash;
                    </span>
                  {/if}
                {/if}
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    <!-- General Properties -->
    {#if sidebarProperties.length}
      <div>
        <h4>
          {localize('DND5E.Properties')}
        </h4>
        <ul class="pills stacked">
          {#each sidebarProperties as prop}
            <li
              class={['pill centered', { warning: prop.suppressed }]}
              data-tooltip={prop.suppressed
                ? localize('TIDY5E.SHEET.Antimagic.warning')
                : undefined}
              {...prop.attributes}
            >
              {prop.label}
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  {/if}

  {#if aboveCustomSections}
    {@render aboveCustomSections()}
  {/if}

  <!-- Custom Sections -->

  {#if showCustomSections}
    {const sectionLabel = $derived(SheetSections.getSectionLabel(context.item))}
    {const sectionType = $derived(
      context.item.parent?.system.isCharacter
        ? 'DOCUMENT.Sheet'
        : 'TIDY5E.SECTION.Title.one',
    )}
    <div>
      <h4>{localize('TIDY5E.SECTION.Title.other')}</h4>
      <div class="pills stacked">
        <!-- svelte-ignore a11y_missing_attribute -->
        <a
          role="button"
          tabindex="0"
          aria-label={localize('TIDY5E.SECTION.Selector.Choose')}
          data-tooltip=""
          class={[
            'pill interactive wrapped no-row-gap centered',
            { disabled: !context.editable },
          ]}
          onclick={() =>
            context.sheet._renderChild(
              new SectionSelectorApplication({
                flag: TidyFlags.section.prop,
                sectionType: localize(sectionType),
                callingDocument: context.item,
                document: context.item,
              }),
            )}
          onkeydown={(ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              context.sheet._renderChild(
                new SectionSelectorApplication({
                  flag: TidyFlags.section.prop,
                  sectionType: localize(sectionType),
                  callingDocument: context.item,
                  document: context.item,
                }),
              );
            }
          }}
        >
          <span class="text-normal">
            {sectionLabel}
          </span>
          <span class="hyphens-auto">
            {section}
          </span>
        </a>

        {#if context.actionSectionEnabled}
          {const actionSectionLabel = $derived(
            SheetSections.getActionSectionLabel(context.item),
          )}

          <!-- svelte-ignore a11y_missing_attribute -->
          <a
            role="button"
            tabindex="0"
            class={[
              'pill interactive wrapped no-row-gap centered',
              { disabled: !context.editable },
            ]}
            data-tooltip="TIDY5E.SECTION.Selector.ChooseAction"
            onclick={() =>
              context.sheet._renderChild(
                new SectionSelectorApplication({
                  flag: TidyFlags.actionSection.prop,
                  sectionType: localize('TIDY5E.SECTION.Action.Title'),
                  callingDocument: context.item,
                  document: context.item,
                }),
              )}
            onkeydown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                context.sheet._renderChild(
                  new SectionSelectorApplication({
                    flag: TidyFlags.actionSection.prop,
                    sectionType: localize('TIDY5E.SECTION.Action.Title'),
                    callingDocument: context.item,
                    document: context.item,
                  }),
                );
              }
            }}
          >
            <span class="text-normal">
              {actionSectionLabel}
            </span>
            <span class="hyphens-auto">
              {actionSection}
            </span>
          </a>
        {/if}
      </div>
    </div>
  {/if}

  {#if 'identifier' in context.system || identifierPills}
    <div>
      <h4>{localize('DND5E.Identifier')}</h4>
      <ul class="pills stacked">
        {@render identifierPills(itemIdentifierPill)}
      </ul>
    </div>
  {/if}
</aside>

{#snippet defaultIdentifierPills(itemIdentifierPill: Snippet)}
  {@render itemIdentifierPill()}
{/snippet}

{#snippet itemIdentifierPill()}
  {#if 'identifier' in context.system && !concealDetails}
    {const itemTypeLabel = $derived(
      CONFIG.Item.typeLabels[context.document.type],
    )}

    <li>
      <!--svelte-ignore a11y_missing_attribute-->
      <a
        role="button"
        tabindex="0"
        class="pill interactive centered wrapped copy-to-clipboard"
        data-action="copyValue"
        data-value={context.item.identifier}
        aria-label={localize('TIDY5E.COMMON.Action.CopyToClipboard')}
      >
        <span class="text-normal">
          {localize(itemTypeLabel)}
        </span>
        <span class="hyphens-auto">
          {context.item.identifier}
        </span>
      </a>
    </li>
  {/if}
{/snippet}

{#snippet savePill()}
  <li class="pill centered">
    <span>
      {localize('DND5E.AbbreviationDC')}
    </span>
    <span class="hyphen-auto">
      {saveContext?.dc.value}
      {#if !saveContext?.multipleAbilities && saveContext?.ability}
        <span class="text-normal">
          {saveContext.abilityTitle ?? saveContext.ability}
        </span>
      {/if}
    </span>
  </li>
{/snippet}

{#snippet toHitPill()}
  <li class="pill centered">
    <span>{context.labels.toHit}</span>
    <span class="text-normal">
      {localize('DND5E.ToHit')}
    </span>
  </li>
{/snippet}

{#snippet damagePills()}
  {#each context.labels.damages ?? [] as damage}
    {#if !isNil(damage.label, '')}
      <li class="pill centered">
        {damage.label}
      </li>
    {/if}
  {/each}
{/snippet}

<style>
  .pill.warning {
    --text-color: var(--t5e-color-palette-yellow-100);
    --t5e-component-pill-border: var(--t5e-color-palette-yellow-100);
    --t5e-component-pill-background: color-mix(
      in oklab,
      var(--t5e-color-palette-orange-100) 16%,
      transparent
    );
    cursor: help;
  }
</style>
