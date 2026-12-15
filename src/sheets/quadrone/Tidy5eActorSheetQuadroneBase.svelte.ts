import { CONSTANTS } from 'src/constants';
import * as Bastion from 'src/features/facility/Bastion';
import { ItemFilterService } from 'src/features/filtering/ItemFilterService.svelte';
import { CoarseReactivityProvider } from 'src/features/reactivity/CoarseReactivityProvider.svelte';
import UserPreferencesService from 'src/features/user-preferences/UserPreferencesService';
import type { Activity5e, SkillData, ToolData } from 'src/foundry/dnd5e.types';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import { TidyFlags } from 'src/foundry/TidyFlags';
import type { DropEffectValue } from 'src/mixins/DragAndDropBaseMixin';
import { getSvelteApplicationMixin } from 'src/mixins/SvelteApplicationMixin.svelte';
import {
  getTidyExtensibleDocumentSheetMixin,
  type TidyDocumentSheetRenderOptions,
} from 'src/mixins/TidyDocumentSheetMixin.svelte';
import { ItemFilterRuntime } from 'src/runtime/item/ItemFilterRuntime.svelte';
import {
  settings,
  SettingsProvider,
  systemSettings,
} from 'src/settings/settings.svelte';
import type {
  ApplicationConfiguration,
  ApplicationRenderOptions,
} from 'src/types/application.types';
import type { Ability } from 'src/types/dnd5e.actor5e.types';
import type { Item5e, ItemChatData } from 'src/types/item.types';
import type {
  ActiveEffect5e,
  Actor5e,
  ActorAbilityContextEntry,
  ActorClassEntryContext,
  ActorSaves,
  ActorSheetQuadroneContext,
  ActorSkillsToolsContext as ActorSkillsToolsContext,
  ActorSpeedSenseEntryContext,
  ActorTraitContext,
  AggregatePinTabInfo,
  CreatureTypeContext,
  ExpandedItemData,
  ExpandedItemIdToLocationsMap,
  Folder,
  InspirationSource,
  LocationToSearchTextMap,
  MessageBus,
  SpellcastingClassContext,
} from 'src/types/types';
import { randomItem, splitSemicolons } from 'src/utils/array';
import { isNil } from 'src/utils/data';
import { getModifierData } from 'src/utils/formatting';
import { mount } from 'svelte';
import ActorLimitedSheet from './actor/ActorLimitedSheet.svelte';
import ActorHeaderStart from './actor/parts/ActorHeaderStart.svelte';
import ActorWarnings from './shared/ActorWarnings.svelte';
import { TidySheetSettingsTabIds } from 'src/applications/settings/sheet/TidySheetSettingsQuadroneApplication.svelte';
import { CustomActorTraitsRuntime } from 'src/runtime/actor-traits/CustomActorTraitsRuntime';
import { JournalQuadrone } from 'src/features/journal/JournalQuadrone.svelte';
import { TidyHooks } from 'src/foundry/TidyHooks';
import { InlineToggleService } from 'src/features/expand-collapse/InlineToggleService.svelte';
import { ExpansionTracker } from 'src/features/expand-collapse/ExpansionTracker.svelte';
import { SvelteMap } from 'svelte/reactivity';
import { Theme } from 'src/theme/theme';
import { TabDocumentItemTypesRuntime } from 'src/runtime/item/TabDocumentItemTypesRuntime';
import { error, warn } from 'src/utils/logging';
import { Activities } from 'src/features/activities/activities';
import { SheetPinsProvider } from 'src/features/sheet-pins/SheetPinsProvider';
import type { ThemeSettings } from 'src/theme/theme.types';
import { Container } from 'src/features/containers/Container';
import { ItemCompendiumBrowse } from 'src/features/compendium/ItemCompendiumBrowse';
import { getThemeV2 } from 'src/theme/theme';
import type { AnySheetPinFlagData } from 'src/foundry/TidyFlags.types';
import { delay } from 'src/utils/asynchrony';
import { Rarity } from 'src/features/rarity/Rarity';

const POST_WINDOW_TITLE_ANCHOR_CLASS_NAME = 'sheet-warning-anchor';

export function getTidy5eActorSheetQuadroneBase<
  TContext extends ActorSheetQuadroneContext,
>(sheetType: string) {
  abstract class Tidy5eActorSheetQuadroneBase extends getTidyExtensibleDocumentSheetMixin(
    sheetType,
    getSvelteApplicationMixin<ApplicationConfiguration | undefined, TContext>(
      foundry.applications.sheets.ActorSheetV2,
    ),
  ) {
    /** An optional tab which can receive pins from other tabs. */
    abstract aggregatePinTab: AggregatePinTabInfo | null;
    itemFilterService: ItemFilterService;
    messageBus = $state<MessageBus>({ message: undefined });
    searchFilters: LocationToSearchTextMap = new SvelteMap<string, string>();
    expandedItems: ExpandedItemIdToLocationsMap = new SvelteMap<
      string,
      Set<string>
    >();
    expandedItemData: ExpandedItemData = new SvelteMap<string, ItemChatData>();
    inlineToggleService = new InlineToggleService();
    sectionExpansionTracker: ExpansionTracker;

    _context = new CoarseReactivityProvider<TContext | undefined>(undefined);

    /** A fixed random number that is tied to the lifetime of an opened sheet. */
    _fixedRandom = 0;

    /**
     * The cached concentration information for the character.
     */
    _concentration: { items: Set<Item5e>; effects: Set<ActiveEffect5e> } = {
      items: new Set<Item5e>(),
      effects: new Set<ActiveEffect5e>(),
    };

    constructor(options?: Partial<ApplicationConfiguration> | undefined) {
      super(options);

      this.itemFilterService = new ItemFilterService(
        {},
        this.actor,
        ItemFilterRuntime.getDocumentFiltersQuadrone,
      );

      this.sectionExpansionTracker = new ExpansionTracker(
        true,
        this.document,
        CONSTANTS.LOCATION_SECTION,
      );
    }

    /**
     * The actor whose items the sheet shows and edits.
     * Matches dnd5e's `inventorySource` to support primary vehicle inventory switching.
     */
    get inventorySource(): Actor5e {
      return this.actor;
    }

    /**
     * A set of item types that should be prevented from being dropped on this type of actor sheet.
     */
    static unsupportedItemTypes: Set<string> = new Set();

    static DEFAULT_OPTIONS: Partial<ApplicationConfiguration> = {
      classes: [
        CONSTANTS.MODULE_ID,
        'sheet',
        'actor',
        sheetType,
        CONSTANTS.SHEET_LAYOUT_QUADRONE,
      ],
      window: {
        controls: [
          {
            action: 'restoreTransformation',
            icon: 'fa-solid fa-backward',
            label: 'DND5E.TRANSFORM.Action.Restore',
            ownership: 'OWNER',
            visible: function (this: Tidy5eActorSheetQuadroneBase) {
              return this.isEditable && this.actor.isPolymorphed;
            },
            position: 'header',
          },
          {
            icon: 'fa-solid fa-swatchbook',
            label: 'TIDY5E.SETTINGS.Sheet.Title',
            action: 'sheetSettings',
            ownership: 'OWNER',
            visible: function (this: Tidy5eActorSheetQuadroneBase) {
              return this.isEditable;
            },
          },
        ],
        resizable: true,
        positioned: true,
        frame: true,
      },
      actions: {
        addOccupant: Tidy5eActorSheetQuadroneBase.#addOccupant,
        decreaseInspiration: Tidy5eActorSheetQuadroneBase.#decreaseInspiration,
        decreaseSlots: Tidy5eActorSheetQuadroneBase.#decreaseSlots,
        findItem: Tidy5eActorSheetQuadroneBase.#findItem,
        increaseInspiration: Tidy5eActorSheetQuadroneBase.#increaseInspiration,
        increaseSlots: Tidy5eActorSheetQuadroneBase.#increaseSlots,
        refreshActor: Tidy5eActorSheetQuadroneBase.#refreshActor,
        rest: Tidy5eActorSheetQuadroneBase.#rest,
        restoreTransformation:
          Tidy5eActorSheetQuadroneBase.#restoreTransformation,
        roll: Tidy5eActorSheetQuadroneBase.#roll,
        showArtwork: Tidy5eActorSheetQuadroneBase.#showArtwork,
        showConfiguration: Tidy5eActorSheetQuadroneBase.#showConfiguration,
        toggleInspiration: Tidy5eActorSheetQuadroneBase.#toggleInspiration,
        useFacility: Tidy5eActorSheetQuadroneBase.#useFacility,
      },
      dragDrop: [
        {
          dragSelector: `[data-tidy-always-draggable]`,
          dropSelector: null,
        },
        {
          dragSelector: '[data-tidy-draggable]',
          dropSelector: null,
        },
      ],
      submitOnClose: true,
    };

    /** @inheritdoc */
    get title() {
      if (!this.actor.isToken) return this.actor.name;
      return `[${game.i18n.localize(TokenDocument.metadata.label)}] ${
        this.actor.name
      }`;
    }

    _getActorSvelteContext(): [key: string, value: any][] {
      return [
        [CONSTANTS.SVELTE_CONTEXT.POSITION_REF, this._position],
        [
          CONSTANTS.SVELTE_CONTEXT.ON_TAB_SELECTED,
          this.onTabSelected.bind(this),
        ],
        [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
        [CONSTANTS.SVELTE_CONTEXT.MESSAGE_BUS, this.messageBus],
        [CONSTANTS.SVELTE_CONTEXT.EXPANDED_ITEM_DATA, this.expandedItemData],
        [CONSTANTS.SVELTE_CONTEXT.EXPANDED_ITEMS, this.expandedItems],
        [
          CONSTANTS.SVELTE_CONTEXT.ON_ITEM_TOGGLED,
          this.onItemToggled.bind(this),
        ],
        [
          CONSTANTS.SVELTE_CONTEXT.ON_FILTER,
          this.itemFilterService.onFilter.bind(this.itemFilterService),
        ],
        [
          CONSTANTS.SVELTE_CONTEXT.ON_FILTER_CLEAR_ALL,
          this.itemFilterService.onFilterClearAll.bind(this.itemFilterService),
        ],
        [CONSTANTS.SVELTE_CONTEXT.LOCATION, ''],
        [
          CONSTANTS.SVELTE_CONTEXT.SECTION_EXPANSION_TRACKER,
          this.sectionExpansionTracker,
        ],
        [CONSTANTS.SVELTE_CONTEXT.ITEM_FILTER_SERVICE, this.itemFilterService],
        [
          CONSTANTS.SVELTE_CONTEXT.INLINE_TOGGLE_SERVICE,
          this.inlineToggleService,
        ],
      ];
    }

    /* -------------------------------------------- */
    /*  Context Data Preparation                    */
    /* -------------------------------------------- */

    _configureRenderOptions(options: ApplicationRenderOptions) {
      if (options.isFirstRender) {
        this._fixedRandom = Math.random();
      }

      return super._configureRenderOptions(options);
    }

    async _prepareContext(options: any): Promise<ActorSheetQuadroneContext> {
      this.itemFilterService.refreshFilters();

      const documentSheetContext = await super._prepareContext(options);

      documentSheetContext.source = documentSheetContext.editable
        ? this.actor.system._source
        : this.actor.system;

      // Concentration
      let saves: ActorSaves = {};

      const isConcentrating =
        this.actor.statuses?.has(CONFIG.specialStatusEffects.CONCENTRATING) ==
        true;

      if (
        [CONSTANTS.SHEET_TYPE_CHARACTER, CONSTANTS.SHEET_TYPE_NPC].includes(
          this.actor.type,
        )
      ) {
        const attrConcentration = this.actor.system.attributes.concentration;
        if (attrConcentration) {
          saves.concentration = {
            isConcentration: true,
            label: game.i18n.localize('DND5E.Concentration'),
            abbr: game.i18n.localize('DND5E.Concentration'),
            mod: Math.abs(attrConcentration.save),
            sign:
              this.actor.system.attributes.concentration.save < 0 ? '-' : '+',
          };
        }
      }

      const rollData = this.actor.getRollData();

      let context: ActorSheetQuadroneContext = {
        actor: this.actor,
        antimagic: this.actor.statuses.has(CONSTANTS.STATUS_ANTIMAGIC),
        appId: this.appId,
        customActorTraits: [],
        customContent: [],
        enableXp:
          systemSettings.value.levelingMode !==
          CONSTANTS.SYSTEM_SETTING_LEVELING_MODE_NO_XP,
        elements: this.options.elements,
        filterData: this.itemFilterService.getFilterData(),
        filterPins:
          ItemFilterRuntime.defaultFilterPinsQuadrone[this.actor.type],
        currentTabId: this.currentTabId,
        isConcentrating,
        itemContext: {},
        items: Array.from(this.inventorySource.items)
          .filter(
            (i: Item5e) =>
              !this.inventorySource.items.has(i.system.container) &&
              // Suppress riders for disabled enchantments
              i.dependentOrigin?.active !== false,
          )
          .toSorted((a: Item5e, b: Item5e) => (a.sort || 0) - (b.sort || 0)),
        journal: TidyFlags.documentJournal.get(this.actor),
        labels: this._getLabels(),
        limited: this.actor.limited,
        modernRules: FoundryAdapter.checkIfModernRules(this.actor),
        owner: this.actor.isOwner,
        tabSheetPins: await SheetPinsProvider.getTabSheetPinsContext(
          this.document,
        ),
        portrait: await this._preparePortrait(
          this.actor,
          documentSheetContext.themeSettings,
        ),
        rollData,
        saves,
        system: this.actor.system,
        tabs: [],
        token: this.token,
        userPreferences: UserPreferencesService.get(),
        warnings:
          foundry.utils
            .deepClone(this.actor._preparationWarnings)
            .filter((w: any) => !isNil(w.message?.trim(), '')) ?? [],

        ...documentSheetContext,

        sheet: this,
      };

      // Concentration
      this._applyConcentration(context);

      context.customActorTraits = CustomActorTraitsRuntime.getEnabledTraits({
        context,
        app: this,
        element: this.element,
      });

      await this.setExpandedItemData();

      // TODO: Fold this into a singular items loop that is triggered by inheritors
      for (const item of this.inventorySource.items) {
        this._prepareItemBase(context, item);
      }

      return context;
    }

    protected async _prepareItemBase(
      context: ActorSheetQuadroneContext,
      item: Item5e,
    ) {
      const ctx = (context.itemContext[item.id] ??= {});

      ctx.canIdentify = FoundryAdapter.canIdentify(this.document);

      if (this._concentration.items.has(item)) {
        ctx.concentration = true;
      }

      ctx.containerName = this.inventorySource.items.get(
        item.system.container,
      )?.name;

      if (item.type === CONSTANTS.ITEM_TYPE_CONTAINER) {
        ctx.containerCapacity = await item.system.computeCapacity();

        ctx.containerContents = await Container.getContainerContents(
          this,
          item,
          {
            unlocked: context.unlocked,
            owner: context.owner,
            editable: context.editable,
          },
        );
      }

      if (item.system.activities) {
        ctx.activities = Activities.getVisibleActivities(item)?.map(
          (activity) =>
            Activities.getActivityItemContext(
              this,
              activity,
              context.unlocked,
              context.editable,
            ),
        );
      }

      ctx.linkedUses = Activities.getLinkedUses(item);

      ctx.totalWeight = item.system.totalWeight?.toNearest(0.1);

      if (item.system.rarities) {
        const { rarity, rarityLabel } = Rarity.getRarityAndLabel(item.system);
        ctx.rarity = rarity;
        ctx.rarityLabel = rarityLabel;
      }
    }

    async _preparePortrait(
      actor: Actor5e,
      // TODO: Eliminate this param once the sheet itself always has a theme available
      theme: ThemeSettings,
    ): Promise<ActorSheetQuadroneContext['portrait']> {
      const defaults = Actor.implementation.getDefaultArtwork(actor._source);
      const showToken =
        actor.flags.dnd5e?.[CONSTANTS.SYSTEM_FLAG_SHOW_TOKEN_PORTRAIT] ===
          true || theme.portraitShape === 'token';
      const effectiveToken = actor.isToken ? actor.token : actor.prototypeToken;
      const isRandom = !!effectiveToken?.randomImg;
      const rawSrc = showToken
        ? (effectiveToken?.texture.src ?? actor.img)
        : actor.img;

      let src = rawSrc;
      if (showToken && isRandom) {
        src = randomItem(await actor.getTokenImages(), this._fixedRandom);
      }

      src = src?.trim();
      src ||= showToken ? defaults.texture.src : defaults.img;

      const isVideo = FoundryAdapter.hasVideoExtension(src);

      return {
        src,
        token: showToken,
        path: showToken ? 'prototypeToken.texture.src' : 'img',
        shape: showToken
          ? 'token'
          : (theme.portraitShape ?? Theme.DEFAULT_PORTRAIT_SHAPE),
        isVideo,
        isRandom,
      };
    }

    /**
     * Prepare labels object for the context.
     * @returns {Record<string, any>}           Object containing various labels.
     * @protected
     */
    _getLabels(): Record<string, any> {
      const labels = { ...this.actor.labels };

      // Currency Labels
      labels.currencies = Object.entries(CONFIG.DND5E.currencies).reduce<
        Record<string, any>
      >((obj, [k, c]) => {
        obj[k] = c.label;
        return obj;
      }, {});

      // Proficiency
      if (this.actor.system.attributes?.prof !== undefined) {
        labels.proficiency =
          game.settings.get('dnd5e', 'proficiencyModifier') === 'dice'
            ? `d${this.actor.system.attributes.prof * 2}`
            : `+${this.actor.system.attributes.prof}`;
      }

      return labels;
    }

    protected _getSpecialTraits(): ActorTraitContext[] {
      const dnd5eFlags = this.actor.flags.dnd5e;

      if (!dnd5eFlags) {
        return [];
      }

      // Character Flags - don't be fooled by the config prop name. It's for PCs and NPCs.
      const characterFlags = CONFIG.DND5E.characterFlags;

      return Object.entries(characterFlags)
        .filter(
          ([name]) => name in dnd5eFlags && !isNil(dnd5eFlags[name], false, ''),
        )
        .map<ActorTraitContext>(([key, val]) => {
          if ('type' in val && [Number, String].includes(val.type)) {
            return {
              label: val.name,
              value: dnd5eFlags[key],
            };
          }
          return { label: val.name };
        });
    }

    _prepareSpellcastingClassContext(): SpellcastingClassContext[] {
      let spellcasting: SpellcastingClassContext[] = [];

      const spellcastingClasses = Object.values<Item5e>(
        this.actor.spellcastingClasses ?? {},
      ).sort(
        (lhs: Item5e, rhs: Item5e) => rhs.system.levels - lhs.system.levels,
      );

      for (const item of spellcastingClasses) {
        const sc = item.spellcasting;
        const ability = this.actor.system.abilities[sc.ability];
        const mod = ability?.mod ?? 0;

        const spellcastingSourceDocument =
          item.system.spellcasting.progression === sc.progression
            ? item
            : item.subclass;

        const name = spellcastingSourceDocument?.name;
        const uuid = spellcastingSourceDocument?.uuid;

        const abilityConfig = CONFIG.DND5E.abilities[sc.ability];
        spellcasting.push({
          type: item?.type ?? 'class',
          uuid,
          name,
          classIdentifier: item.system.identifier,
          ability: {
            key: sc.ability,
            mod: getModifierData(mod),
            label: abilityConfig?.label ?? sc.ability,
            abbreviation: abilityConfig?.abbreviation ?? sc.ability,
          },
          attack: {
            mod: getModifierData(sc.attack),
          },
          prepared: sc.preparation,
          primary: !!item.system.isOriginalClass,
          usesPrimarySpellcastingAbility:
            this.actor.system.attributes.spellcasting === sc.ability,
          save: sc.save,
        });
      }

      return spellcasting;
    }

    _getClassesAndOrphanedSubclasses(): {
      classes: ActorClassEntryContext[];
      orphanedSubclasses: Item5e[];
    } {
      const subclasses: Item5e[] = Object.values(this.actor.subclasses);
      const classes = Object.values(this.actor.classes)
        .map<ActorClassEntryContext>((cls: Item5e) => {
          const maxLevelDelta =
            CONFIG.DND5E.maxLevel - this.actor.system.details.level;

          const spellcasting = cls.system.spellcasting
            ? {
                dc: cls.system.spellcasting.save,
                ability: (
                  CONFIG.DND5E.abilities[cls.system.spellcasting.ability]
                    ?.abbreviation ?? cls.system.spellcasting.ability
                )?.toLocaleUpperCase(),
              }
            : undefined;

          const subclass = subclasses.findSplice(
            (s: Item5e) => s.system.classIdentifier === cls.identifier,
          );

          let needsSubclass = false;
          if (!subclass) {
            const subclassAdvancement = cls.advancement.byType.Subclass?.[0];
            needsSubclass =
              subclassAdvancement &&
              subclassAdvancement.level <= cls.system.levels;
          }

          return {
            name: cls.name,
            levels: cls.system.levels,
            isOriginalClass: cls.system.isOriginalClass,
            spellcasting,
            item: cls,
            img: cls.img,
            availableLevels: Array.fromRange(CONFIG.DND5E.maxLevel + 1)
              .slice(1)
              .map((level) => {
                const delta = level - cls.system.levels;
                return { level, delta, disabled: delta > maxLevelDelta };
              }),
            uuid: cls.uuid,
            subclass,
            needsSubclass,
          };
        })
        .toSorted((left, right) => right.levels - left.levels);

      return { classes, orphanedSubclasses: subclasses };
    }

    /* -------------------------------------------- */

    _applyConcentration(context: ActorSheetQuadroneContext) {
      if (
        [CONSTANTS.SHEET_TYPE_CHARACTER, CONSTANTS.SHEET_TYPE_NPC].includes(
          context.actor.type,
        )
      ) {
        const attrConcentration = context.actor.system.attributes.concentration;
        if (
          context.actor.statuses.has(
            CONFIG.specialStatusEffects.CONCENTRATING,
          ) ||
          (context.unlocked && attrConcentration)
        ) {
          (context.saves ??= {}).concentration = {
            isConcentration: true,
            label: game.i18n.localize('DND5E.Concentration'),
            abbr: game.i18n.localize('DND5E.Concentration'),
            mod: Math.abs(attrConcentration.save),
            sign:
              context.actor.system.attributes.concentration.save < 0
                ? '-'
                : '+',
          };
        }
      }
    }

    _prepareAbilities(
      context: ActorSheetQuadroneContext,
    ): ActorAbilityContextEntry[] {
      return Object.entries<Ability>(context.system.abilities).map(
        ([key, ability]) => ({
          ...ability, // Modifier, save mod, save proficiency, score value
          key, // For saving
          abbr: CONFIG.DND5E.abilities[key]?.abbreviation ?? '', // the visible abbreviation button label
          hover: CONFIG.DND5E.proficiencyLevels[ability.proficient], // not used?
          icon: CONFIG.DND5E.abilities[key]?.icon, // not used?
          label: CONFIG.DND5E.abilities[key]?.label, // tooltip and aria label
          source: context.source.abilities[key], // source.value on the input
        }),
      );
    }

    /**
     * Prepare actor traits for display.
     * @param {ApplicationRenderContext} context  Context being prepared.
     * @returns {Record<string, object[]>}
     * @protected
     */
    _prepareTraits(): Record<string, ActorTraitContext[]> {
      // TODO: Account for sign and units where applicable
      const traits: Record<string, ActorTraitContext[]> = {};
      for (const [trait, config] of Object.entries(CONFIG.DND5E.traits)) {
        const actorKeyPath =
          'actorKeyPath' in config ? config.actorKeyPath : undefined;
        const key = actorKeyPath ?? `system.traits.${trait}`;
        const data = foundry.utils.deepClone(
          foundry.utils.getProperty(this.actor, key),
        );
        if (['dm', 'languages'].includes(trait) || !data) continue;

        let values = data.value;
        if (!values) {
          values = [];
        } else if (values instanceof Set) {
          values = Array.from(values);
        } else if (!Array.isArray(values)) values = [values];
        values = values.map((key: string) => {
          const value: {
            key: string;
            label: string;
            icons: { icon: string; label: string }[];
          } = {
            key,
            label: dnd5e.documents.Trait.keyLabel(key, { trait }) ?? key,
            icons: [],
          };
          const icons = value.icons;
          if (data.bypasses?.size && CONFIG.DND5E.damageTypes[key]?.isPhysical)
            icons.push(
              ...data.bypasses.map((p: string) => {
                const type = CONFIG.DND5E.itemProperties[p]?.label;
                return {
                  icon: p,
                  label: game.i18n.format(
                    'DND5E.DAMAGE.PhysicalBypass.DescriptionShort',
                    {
                      type,
                    },
                  ),
                };
              }),
            );
          return value;
        });

        if (data.custom) {
          splitSemicolons(data.custom).forEach((label) =>
            values.push({ label }),
          );
        }

        if (values.length) {
          traits[trait] = values;
        }
      }

      // If petrified, display "All Damage" instead of all damage types separately
      if (this.document.hasConditionEffect('petrification')) {
        traits.dr = [{ label: game.i18n.localize('DND5E.DAMAGE.All') }];
      }

      // Prepare damage modifications
      const dm = this.actor.system.traits?.dm;
      if (dm) {
        const rollData = this.actor.getRollData({ deterministic: true });
        const values = Object.entries(dm.amount)
          .map(([k, v]) => {
            const total = dnd5e.utils.simplifyBonus(v, rollData);
            if (!total) return null;
            const mod = getModifierData(total);
            const value: {
              label: string;
              cssClass: string;
              icons: { icon: string; label: string }[];
              value: string;
              sign: string;
            } = {
              label: `${dnd5e.documents.Trait.keyLabel(k, { trait: 'dm' })}`,
              sign: mod.sign,
              value: mod.value,
              cssClass: total > 0 ? 'negative' : 'positive',
              icons: [],
            };
            const icons = value.icons;
            if (dm.bypasses.size && CONFIG.DND5E.damageTypes[k]?.isPhysical)
              icons.push(
                ...dm.bypasses.map((p: string) => {
                  const type = CONFIG.DND5E.itemProperties[p]?.label;
                  return {
                    icon: p,
                    label: game.i18n.format(
                      'DND5E.DAMAGE.PhysicalBypass.DescriptionShort',
                      { type },
                    ),
                  };
                }),
              );
            return value;
          })
          .filter((f) => !!f);

        if (values.length) traits.dm = values;
      }

      traits.languages ??= [];
      traits.languages.push(
        ...Tidy5eActorSheetQuadroneBase._getLanguageTraits(this.actor),
      );

      // Display weapon masteries
      for (const key of this.actor.system.traits?.weaponProf?.mastery?.value ??
        []) {
        let value = traits.weapon?.find((w) => w.key === key);
        if (!value) {
          value = {
            key,
            label:
              dnd5e.documents.Trait.keyLabel(key, { trait: 'weapon' }) ?? key,
            icons: [],
          };
          traits.weapon ??= [];
          traits.weapon.push(value);
        }
        (value.icons ??= []).push({
          icon: 'fa-solid fa-circle-star mastery',
          label: game.i18n.format('DND5E.WEAPON.Mastery.Label'),
        });
      }

      Object.values(traits).forEach((t) => {
        t.sort((a, b) =>
          (a.label ?? a.value ?? '').localeCompare(
            b.label ?? b.value ?? '',
            game.i18n.lang,
          ),
        );
      });

      return traits;
    }

    public static _getLanguageTraits(actor: Actor5e) {
      let languageTraits: ActorTraitContext<number>[] = [];
      const languages = actor.system.traits?.languages?.labels;

      if (languages?.languages?.length) {
        languageTraits = languages.languages.map((label: string) => ({
          label,
        }));
      } else {
        languageTraits = [{ label: FoundryAdapter.localize('DND5E.None') }];
      }

      for (const [key, { label }] of Object.entries(
        CONFIG.DND5E.communicationTypes,
      )) {
        const data = actor.system.traits?.languages?.communication?.[key];
        if (!data?.value) continue;
        languageTraits.push({
          label,
          value: data.value,
          units:
            CONFIG.DND5E.movementUnits[data.units]?.abbreviation ?? data.units,
          unitsKey: data.units,
        });
      }

      return languageTraits;
    }

    /* -------------------------------------------- */

    /**
     * Prepare actor skills or tools for display.
     * @param context     Context being prepared.
     * @param property    Type of data being prepared.
     */
    _getSkillsToolsContext<T extends 'skills' | 'tools'>(
      context: ActorSheetQuadroneContext,
      property: T,
    ): (T extends 'skills'
      ? ActorSkillsToolsContext<SkillData>
      : ActorSkillsToolsContext<ToolData>)[] {
      const baseAbility = (key: string) => {
        let src = context.source[property]?.[key]?.ability;
        if (src) return src;
        if (property === 'skills') src = CONFIG.DND5E.skills[key]?.ability;
        return src ?? 'int';
      };

      return Object.entries(context.system[property] ?? {})
        .filter(
          ([key]) =>
            key in CONFIG.DND5E[property] ||
            (property === 'tools' && key in CONFIG.DND5E.vehicleTypes),
        )
        .map(([key, entry]: [string, any]) => ({
          ...entry,
          key,
          abbreviation: CONFIG.DND5E.abilities[entry.ability]?.abbreviation,
          baseAbility: baseAbility(key),
          hover: CONFIG.DND5E.proficiencyLevels[entry.value],
          label:
            property === 'skills'
              ? CONFIG.DND5E.skills[key]?.label
              : dnd5e.documents.Trait.keyLabel(key, { trait: 'tool' }),
          source: context.source[property]?.[key],
        }))
        .toSorted((a, b) =>
          (a.label ?? '').localeCompare(b.label ?? '', game.i18n.lang),
        );
    }

    /** A warning tag for the sidebar speed list when dnd5e marks the actor as slowed. */
    _getModifiedSpeedTraits(): ActorTraitContext[] {
      const movement = this.actor.system.attributes?.movement;
      const baseWalk = dnd5e.utils.simplifyBonus(
        this.actor.system._source.attributes?.movement?.speeds?.walk ||
          movement?.fromSpecies?.walk,
        this.actor.getRollData({ deterministic: true }),
      );

      // System flags actors with 0 walk speed (ships, swimmers)
      const slowed =
        (!!movement?.slowed && baseWalk > 0) ||
        this.actor.hasConditionEffect('halfMovement') ||
        this.actor.hasConditionEffect('noMovement');

      if (!slowed) {
        return [];
      }

      return [
        {
          key: 'slowed',
          label: FoundryAdapter.localize('TIDY5E.ACTOR.Movement.Slowed.Label'),
          icons: [
            {
              icon: 'fa-solid fa-triangle-exclamation',
              label: FoundryAdapter.localize(
                'TIDY5E.ACTOR.Movement.Slowed.Tooltip',
              ),
            },
          ],
          cssClass: 'warning',
        },
      ];
    }

    _getMovementSpeeds(): ActorSpeedSenseEntryContext[] {
      const systemMovement = this.actor.system.attributes.movement;
      // const systemSpeeds = systemMovement.speeds;
      const sourceSpeeds =
        this.actor.system._source.attributes?.movement?.speeds ?? {};

      function excludeSpeed(key: string) {
        return (
          isNil(systemMovement.speeds[key], 0, '') &&
          isNil(sourceSpeeds[key], 0, '')
        );
      }

      const speeds = Object.entries(CONFIG.DND5E.movementTypes)
        .reduce<ActorSpeedSenseEntryContext[]>((acc, [key, config]) => {
          if (excludeSpeed(key) || config.hidden) {
            return acc;
          }
          if (systemMovement.speeds[key] === 0) {
            return acc;
          }

          const parenthetical =
            key === CONSTANTS.MOVEMENT_FLY && systemMovement.hover
              ? FoundryAdapter.localize('DND5E.MOVEMENT.Hover')
              : undefined;

          acc.push({
            key,
            label: config.label,
            value:
              FoundryAdapter.formatNumber(
                Math.round(+systemMovement.speeds[key]),
              ) ?? '',
            units:
              CONFIG.DND5E.movementUnits[systemMovement.units]?.abbreviation ??
              systemMovement.units,
            unitsKey: systemMovement.units,
            parenthetical,
          });

          return acc;
        }, [])
        .toSorted((left, right) =>
          left.key === CONSTANTS.MOVEMENT_WALK
            ? -1
            : right.key === CONSTANTS.MOVEMENT_WALK
              ? 1
              : +(right.value ?? 0) - +(left.value ?? 0),
        );

      if (speeds.length === 0) {
        speeds.push({
          key: CONSTANTS.MOVEMENT_WALK,
          label: CONFIG.DND5E.movementTypes.walk.label,
          units:
            CONFIG.DND5E.movementUnits[systemMovement.units]?.abbreviation ??
            systemMovement.units,
          value: systemMovement.speeds.walk?.toString() ?? '0',
          unitsKey: systemMovement.units,
        });
      }

      // Add special movement if set
      if (systemMovement.special && systemMovement.special.trim() !== '') {
        const usedKeys = new Set(speeds.map((speed) => speed.key));

        for (const special of systemMovement.special.split(';')) {
          const proposedSpecialKey = `special-${special.slugify()}`;
          // Catch N dupes while we're at it
          let key = proposedSpecialKey;
          let suffix = 1;
          while (usedKeys.has(key)) {
            key = `${proposedSpecialKey}-${suffix++}`;
          }
          usedKeys.add(key);
          speeds.push({
            key: key,
            label: special,
            units: '',
            value: '',
            unitsKey: '',
          });
        }
      }

      if (systemMovement.ignoredDifficultTerrain?.size > 0) {
        const hasAll = systemMovement.ignoredDifficultTerrain.has('all');

        // Core dnd5e keeps all/magical/nonmagical outside CONFIG.difficultTerrainTypes;
        // they're added as extras when building the field. Fall back to dnd5e loc keys.
        const EXTRAS: Record<string, string> = {
          all: 'DND5E.REGIONBEHAVIORS.DIFFICULTTERRAIN.Type.All',
          magical: 'DND5E.REGIONBEHAVIORS.DIFFICULTTERRAIN.Type.Magical',
          nonmagical: 'DND5E.REGIONBEHAVIORS.DIFFICULTTERRAIN.Type.Nonmagical',
          webs: 'DND5E.REGIONBEHAVIORS.DIFFICULTTERRAIN.Type.Webs',
        };
        const getTerrainLabel = (t: string): string =>
          CONFIG.DND5E.difficultTerrainTypes[t]?.label ??
          (EXTRAS[t] ? FoundryAdapter.localize(EXTRAS[t]) : t);

        const types = hasAll
          ? getTerrainLabel('all')
          : new Intl.ListFormat(game.i18n.lang).format(
              [...systemMovement.ignoredDifficultTerrain]
                .map((t: string) => getTerrainLabel(t))
                .filter((l): l is string => !!l),
            );

        const label = hasAll
          ? FoundryAdapter.localize(
              'TIDY5E.CHARACTER.Traits.DifficultTerrain.IgnoreAll',
            )
          : types;
        
        const tooltip = FoundryAdapter.localize(
          'TIDY5E.CHARACTER.Traits.DifficultTerrain.Ignores',
          { type: types },
        );

        speeds.push({
          key: 'ignoredDifficultTerrain',
          label,
          units: '',
          value: '',
          unitsKey: '',
          icons: [{ icon: 'fa-solid fa-person-hiking', label: tooltip }],
          attributes: { 'data-tooltip': tooltip },
        });
      }

      return speeds;
    }

    _getSenses(): ActorSpeedSenseEntryContext[] {
      const senseConfig = this.actor.system.attributes.senses;

      const senses = Object.entries(CONFIG.DND5E.senses).reduce<
        ActorSpeedSenseEntryContext[]
      >((acc, [key, config]) => {
        const value = senseConfig.ranges[key];

        if (!value || value === 0) {
          return acc;
        }

        acc.push({
          key,
          label: config.label,
          value: Math.round(+value).toString(),
          units:
            CONFIG.DND5E.movementUnits[senseConfig.units]?.abbreviation ??
            senseConfig.units,
          unitsKey: senseConfig.units,
        });

        return acc;
      }, []);

      if (!isNil(senseConfig.special, '')) {
        const specialSenses = dnd5e.utils
          .splitSemicolons(senseConfig.special)
          .map((s: string, i: number) => ({
            key: `custom${i + 1}`,
            label: s,
          }));

        senses.push(...specialSenses);
      }

      return senses.toSorted((left, right) =>
        left.key === 'darkvision'
          ? -1
          : right.key === 'darkvision'
            ? 1
            : +right.value - +left.value,
      );
    }

    _getCreatureType(): CreatureTypeContext {
      const { details } = this.actor.system;

      const creatureType = CONFIG.DND5E.creatureTypes[details.type.value];

      return {
        icon: creatureType?.icon ?? 'icons/svg/mystery-man.svg',
        title:
          details.type.value === 'custom'
            ? details.type.custom
            : creatureType?.label,
        reference: SettingsProvider.settings.referenceTooltipCreatureType.get()
          ? creatureType?.reference
          : undefined,
        subtitle: details.type.subtype,
      };
    }

    /* -------------------------------------------- */
    /*  Component Management                        */
    /* -------------------------------------------- */

    _createAdditionalComponents(node: HTMLElement) {
      if (this.actor.limited) {
        return [];
      }

      const windowHeader = this.element.querySelector('.window-header');

      const headerStart = mount(ActorHeaderStart, {
        target: windowHeader,
        anchor: windowHeader.querySelector('.window-title'),
        context: new Map<string, any>([
          [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
        ]),
      });

      const warningHeaderControl = mount(ActorWarnings, {
        target: windowHeader,
        anchor: this.element.querySelector(
          `.${POST_WINDOW_TITLE_ANCHOR_CLASS_NAME}`,
        ),
        context: new Map<string, any>([
          [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
        ]),
      });

      return [headerStart, warningHeaderControl];
    }

    _createLimitedViewComponent(node: HTMLElement): Record<string, any> {
      const component = mount(ActorLimitedSheet, {
        target: node,
        context: new Map<any, any>([
          [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
        ]),
      });

      return component;
    }

    /* -------------------------------------------- */
    /*  Rendering Life-Cycle Methods                */
    /* -------------------------------------------- */

    async _renderFrame(options: TidyDocumentSheetRenderOptions = {}) {
      const html = await super._renderFrame(options);
      if (!game.user.isGM && this.actor.limited) return html;

      // Preparation warnings.
      const postWindowTitleComponentAnchor = document.createElement('div');
      postWindowTitleComponentAnchor.classList.add(
        'hidden',
        POST_WINDOW_TITLE_ANCHOR_CLASS_NAME,
      );
      postWindowTitleComponentAnchor.role = 'presentation';

      const header = html.querySelector('.window-header');
      header
        .querySelector('.window-title')
        .insertAdjacentElement('afterend', postWindowTitleComponentAnchor);

      return html;
    }

    _updateFrame(options: ApplicationRenderOptions) {
      super._updateFrame(options);

      this._applySheetThemeClasses(this._themeSettings);
    }

    _applySheetThemeClasses(themeSettings: ThemeSettings) {
      const isBasic = themeSettings.useBasicTheme;
      const isParchment = !themeSettings.useHeaderBackground || isBasic;
      const foundryThemeIsDark = getThemeV2(this.actor) === 'dark';
      const isDark = !isParchment || foundryThemeIsDark;

      this.element.classList.toggle('theme-parchment', isParchment);
      this.element.classList.toggle('theme-basic', isBasic);

      for (const node of this.element.querySelectorAll(
        '.window-header, .sheet-header',
      )) {
        node.classList.toggle('theme-dark', isDark);
      }
    }

    async _onRender(
      context: ActorSheetQuadroneContext,
      options: TidyDocumentSheetRenderOptions,
    ) {
      await super._onRender(context, options);

      // Apply attribution & reference tooltips
      this.element
        .querySelectorAll('[data-attribution],[data-reference-tooltip]')
        .forEach((e: HTMLElement) => this._applyTooltips(e));
    }

    /**
     * Apply a property attribution tooltip to an element.
     * @param {HTMLElement} element  The element to get the tooltip.
     * @protected
     */
    _applyTooltips(element: HTMLElement) {
      const uuid = element.dataset.referenceTooltip ?? this.actor.uuid;
      element.dataset.tooltip = `
          <section class="loading" data-uuid="${uuid}"><i class="fas fa-spinner fa-spin-pulse"></i></section>
        `;
      if (element.dataset.attribution)
        element.dataset.tooltipClass = 'property-attribution';
    }

    /* -------------------------------------------- */
    /*  Event Listeners and Handlers                */
    /* -------------------------------------------- */

    async _addDocument(args: {
      tabId: string;
      customSection?: string;
      creationItemTypes?: string[];
      data?: Record<string, any>;
    }) {
      let { type: datasetType, ...restDataSet } = args.data ?? {};

      if (args.tabId === CONSTANTS.TAB_EFFECTS) {
        // Effect sections key off the effect category, not an ActiveEffect
        // subtype, so `datasetType` is deliberately not forwarded here.
        return await FoundryAdapter.addEffect(
          restDataSet.effectType,
          this.actor,
        );
      }

      const actor = this.inventorySource;

      // TODO: Later, if we want to keep the current behavior of preselecting the type: `const types = this._addDocumentItemTypes(args.tabId).filter(` and delete the if() below.
      let types = this._addDocumentItemTypes(args.tabId).filter(
        (type) =>
          !CONFIG.Item.dataModels[type].metadata?.singleton ||
          !actor.itemTypes[type].length,
      );

      if (datasetType) {
        const proposedTypes = types.filter((t) => t === datasetType);
        if (proposedTypes.length) {
          types = proposedTypes;
        }
      }

      if (types.length > 1) {
        const createData = types.includes(datasetType)
          ? { type: datasetType, ...restDataSet }
          : { ...restDataSet };

        return await Item.implementation.createDialog(
          createData,
          {
            parent: actor,
            pack: actor.pack,
            types,
          },
          { sheet: this },
        );
      }

      const type = types[0];
      return await Item.implementation.create(
        {
          type,
          name: game.i18n.format('DOCUMENT.New', {
            type: game.i18n.format(CONFIG.Item.typeLabels[type]),
          }),
          ...restDataSet,
        },
        { parent: actor, renderSheet: true },
      );
    }

    /* -------------------------------------------- */

    /**
     * Determine the types of items that can be added depending on the current tab.
     * @param {string} tab  Currently viewed tab.
     * @returns {string[]}  Types of items to allow to create.
     */
    _addDocumentItemTypes(tab: string): string[] {
      return TabDocumentItemTypesRuntime.getTypes(tab, this.document);
    }

    private async setExpandedItemData() {
      this.expandedItemData.clear();
      for (const [id, locations] of this.expandedItems) {
        if (locations.size === 0) {
          continue;
        }
        const item = this.inventorySource.items.get(id);
        if (item) {
          this.expandedItemData.set(
            id,
            await item.getChatData({ secrets: this.actor.isOwner }),
          );
        }
      }
    }

    _getDocumentSubmissionInformation(target: HTMLElement) {
      const info = super._getDocumentSubmissionInformation(target);

      if (this.inventorySource === this.actor || !info.itemId || info.item) {
        return info;
      }

      // Items from another actor's inventory aren't on this sheet's actor. (e.g. the primary vehicle)
      const item = this.inventorySource.items.get(info.itemId);
      const activity = item?.system?.activities?.get(info.activityId);

      return {
        ...info,
        item,
        activity,
        targetDocument: info.effect ?? activity ?? item ?? info.targetDocument,
      };
    }

    /** @override */
    _openDocumentSheet(doc: any, options = {}) {
      // Actor sheets are too large to render as children of the group sheet window.
      // If the group sheet is detached, open the actor sheet in its own detached window.
      if (doc instanceof foundry.documents.Actor) {
        const { windowId } = this.window ?? {};
        const windowOptions = windowId
          ? { window: { detached: true, windowId } }
          : {};
        doc?.sheet?.render({ force: true, ...windowOptions, ...options });
      } else if (doc?.sheet) {
        this._renderChild(doc.sheet, options);
      }
    }

    /* -------------------------------------------- */
    /*  Drag and Drop                               */
    /* -------------------------------------------- */

    _allowedDropBehaviors(
      event: DragEvent,
      data?: { type?: string; uuid?: string },
    ) {
      if (!data?.uuid) {
        return new Set<DropEffectValue>(['copy', 'link']);
      }

      const allowed = new Set<DropEffectValue>(['copy', 'move', 'link']);
      const s = foundry.utils.parseUuid(data.uuid);
      const t = foundry.utils.parseUuid(this.document.uuid);
      const sCompendium =
        s.collection instanceof
        foundry.documents.collections.CompendiumCollection;
      const tCompendium =
        t.collection instanceof
        foundry.documents.collections.CompendiumCollection;

      // If either source or target are within a compendium, but not inside the same compendium, move not allowed
      if ((sCompendium || tCompendium) && s.collection !== t.collection) {
        allowed.delete('move');
      }

      return allowed;
    }

    _defaultDropBehavior(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      data?: { type?: string; uuid?: string },
    ): DropEffectValue {
      if (!data?.uuid) {
        return 'copy';
      }

      if (data.type === CONSTANTS.FLAG_TYPE_TIDY_JOURNAL) {
        return this.actor.uuid === data.uuid ? 'move' : 'copy';
      }

      const d = foundry.utils.parseUuid(data.uuid);
      const t = foundry.utils.parseUuid(
        data.type === CONSTANTS.DOCUMENT_NAME_ITEM
          ? this.inventorySource.uuid
          : this.document.uuid,
      );
      const base = d.embedded?.length ? 'document' : 'primary';

      return d.collection === t.collection &&
        d[`${base}Id`] === t[`${base}Id`] &&
        d[`${base}Type`] === t[`${base}Type`]
        ? 'move'
        : 'copy';
    }

    /** @inheritDoc */
    _onDragStart(
      event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
    ) {
      const el = event.currentTarget;
      if (event.target.classList.contains('content-link')) return;

      // Add another deferred deactivation to catch the second pointerenter event that seems to be fired on Firefox.
      requestAnimationFrame(() => game.tooltip.deactivate());
      game.tooltip.deactivate();

      if (el.closest('[data-effect-id]')) {
        return this._onDragEffect(event);
      }

      if (el.dataset.tidyJournalId) {
        return this._onDragJournal(event);
      }

      if (el.dataset.activityId) {
        return this._onDragActivity(event);
      }

      if (
        el.matches('[data-item-id] > [data-tidy-table-row], [data-item-id]')
      ) {
        return this._onDragItem(event);
      }

      super._onDragStart(event);
    }

    /**
     * Handling beginning a drag-drop operation on an Active Effect.
     * @param event  The originating drag event.
     * @protected
     */
    _onDragEffect(
      event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
    ) {
      const { effectId, parentId } =
        event.currentTarget.closest<HTMLElement>('[data-effect-id]')?.dataset ??
        {};
      const collection =
        this.actor.items.get(parentId)?.effects ?? this.actor.effects;
      const effect = collection.get(effectId);

      if (effect) {
        event.dataTransfer?.setData(
          'text/plain',
          JSON.stringify(effect.toDragData()),
        );
      }
    }

    /**
     * Handling beginning a drag-drop operation on a Tidy Journal Entry.
     * @param event The originating drag event.
     * @returns
     */
    _onDragJournal(
      event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
    ) {
      const el = event.currentTarget;
      const journalSortDragData = {
        tidyJournalId: el.dataset.tidyJournalId,
        uuid: event.target.closest<HTMLElement>('[data-document-uuid]')?.dataset
          .documentUuid,
        type: CONSTANTS.FLAG_TYPE_TIDY_JOURNAL,
      };

      event.dataTransfer?.setData(
        'text/plain',
        JSON.stringify(journalSortDragData),
      );
      return;
    }

    /**
     * Handling beginning a drag-drop operation on an Activity.
     * @param event The originating drag event.
     */
    _onDragActivity(
      event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
    ) {
      const itemDataset =
        event.target.closest<HTMLElement>('[data-item-id]')?.dataset;
      const activityDataset =
        event.target.closest<HTMLElement>('[data-activity-id]')?.dataset;
      const activity = this.actor.items
        .get(itemDataset?.itemId)
        ?.system.activities?.get(activityDataset?.activityId);
      if (activity)
        event.dataTransfer?.setData(
          'text/plain',
          JSON.stringify(activity.toDragData()),
        );
    }

    /**
     * Handling beginning a drag-drop operation on an Item.
     * @param event The originating drag event.
     */
    _onDragItem(
      event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
    ) {
      const { itemId } =
        event.target.closest<HTMLElement>('[data-item-id]')?.dataset ?? {};

      const item = this.inventorySource.items.get(itemId);

      TidyHooks.tidy5eSheetsItemHoverOff(event, item);

      if (item) {
        event.dataTransfer?.setData(
          'text/plain',
          JSON.stringify(item.toDragData()),
        );
      }
    }

    async _onDrop(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      currentDragData: Record<string, any> | undefined,
    ): Promise<any> {
      (event as any)._behavior = this._dropBehavior(event);

      this._currentDragEvent = event;
      const data =
        currentDragData ??
        foundry.applications.ux.TextEditor.getDragEventData(event);
      const actor = this.actor;
      const allowed = TidyHooks.foundryDropActorSheetData(actor, this, data);
      if (allowed === false) return;

      // Sheet Pins
      const sheetPinDoc = await fromUuid(data.uuid);
      if (
        sheetPinDoc?.actor === this.actor &&
        event.target.closest('[data-tidy-sheet-part="sheet-pins"]')
      ) {
        let relativeUuid = FoundryAdapter.buildRelativeUuid(sheetPinDoc);
        return await this._onDropPin(event, {
          id: relativeUuid,
          doc: sheetPinDoc,
        });
      }

      // Other Drops
      switch (data.type) {
        case CONSTANTS.FLAG_TYPE_TIDY_JOURNAL:
          return await this._onDropJournal(event, data);
        case CONSTANTS.DOCUMENT_NAME_ACTIVITY:
          // Activity5e can't be found by `.getDocumentClass()`.
          const document = await fromUuid(data.uuid);
          return await this._onDropActivity(event, document);
      }

      return await super._onDrop(event, data ?? currentDragData);
    }

    async _onDropPin(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      data: { id: string; doc: any },
    ) {
      const tabId = CONFIG.TIDY5E.utils.getTabIdFromEvent(event);

      if (!tabId) {
        warn('Unable to pin. Tab ID not found.', false, { event, data });
        return;
      }

      if (!SheetPinsProvider.isPinned(data.doc, tabId)) {
        const pinType: AnySheetPinFlagData['type'] | undefined =
          data.doc.documentName === CONSTANTS.DOCUMENT_NAME_ITEM
            ? 'item'
            : data.doc.documentName === CONSTANTS.DOCUMENT_NAME_ACTIVITY
              ? 'activity'
              : undefined;

        if (pinType) {
          await SheetPinsProvider.pin(data.doc, tabId, pinType);
        }
      }

      return await this._onSortPins(event, data.id);
    }

    async _onSortPins(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      srcId: string,
    ) {
      const targetId = event.target
        ?.closest('[data-pin-id]')
        ?.getAttribute('data-pin-id');

      if (!targetId || srcId === targetId) {
        return;
      }

      const tabId = CONFIG.TIDY5E.utils.getTabIdFromEvent(event);

      if (!tabId) {
        warn('Unable to sort pins. Tab ID not found.', false, { event, srcId });
        return;
      }

      return await SheetPinsProvider.sortPins(
        this.document,
        tabId,
        srcId,
        targetId,
      );
    }

    async _onDropJournal(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      data: any,
    ) {
      const journal = TidyFlags.documentJournal.get(this.actor);
      const actorOwnsJournal = journal[data.tidyJournalId];
      const targetEntryId = event.target.closest<HTMLElement>(
        '[data-tidy-journal-id]',
      )?.dataset.tidyJournalId;

      const behavior = this._dropBehavior(event, data);

      const sourceDocument = await fromUuid(data.uuid);
      const sourceEntry =
        TidyFlags.documentJournal.get(sourceDocument)[data.tidyJournalId];

      if (behavior === 'move' && actorOwnsJournal && !!targetEntryId) {
        // Sort

        if (!sourceEntry) {
          return;
        }

        JournalQuadrone.sort(this.actor, sourceEntry.id, targetEntryId);
      } else {
        if (!sourceDocument) {
          return;
        }

        // Copy
        const sourceJournal = TidyFlags.documentJournal.get(sourceDocument);
        const sourceEntry = sourceJournal[data.tidyJournalId];

        if (!sourceEntry) {
          return;
        }

        const behavior = this._dropBehavior(event, data);

        const newId = foundry.utils.randomID();
        JournalQuadrone.add(this.actor, {
          ...sourceEntry,
          id: newId,
        });

        // Remove from source actor if this is a move
        if (behavior === 'move') {
          JournalQuadrone.remove(sourceDocument, data.tidyJournalId);
        }
      }
    }

    /** @override */
    async _onDropActor(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      document: Actor5e,
    ) {
      const canPolymorph =
        game.user.isGM ||
        (this.actor.isOwner && game.settings.get('dnd5e', 'allowPolymorphing'));

      if (
        canPolymorph &&
        // TODO: Create a polymorph tab ID denylist that implementing sheet classes can opt into
        this.currentTabId !== CONSTANTS.TAB_CHARACTER_BASTION
      ) {
        return await this._onDropPolymorph(document);
      }

      return await super._onDropActor(event, document);
    }

    async _onDropPolymorph(document: Actor5e) {
      // Configure the transformation
      const settings =
        await dnd5e.applications.actor.TransformDialog.promptSettings(
          this.actor,
          document,
          {
            transform: {
              settings: game.settings.get('dnd5e', 'transformationSettings'),
            },
          },
        );

      if (!settings) {
        return;
      }

      await game.settings.set(
        'dnd5e',
        'transformationSettings',
        settings.toObject(),
      );

      const hookId = Hooks.on(
        'dnd5e.transformActorV2',
        (
          originalActor: Actor5e,
          newActorSource: any,
          data: any,
          settings: unknown,
          options: unknown,
        ) => {
          if (this.actor.system.favorites) {
            const transformTargetFavorites = data.system?.favorites ?? [];

            // Merge favorites, favoring the destination transformation actor's favorites, if any.
            const favoritesMap = [
              ...this.actor.system.favorites,
              ...transformTargetFavorites,
            ].reduce<Map<string, any>>(
              (prev, curr) => prev.set(curr.id, curr),
              new Map<string, any>(),
            );
            const favorites = Array.from(favoritesMap).map((f) => f[1]);

            foundry.utils.mergeObject(data, {
              ['system.favorites']: favorites,
            });
          }
        },
      );

      try {
        return await this.actor.transformInto(document, settings);
      } finally {
        Hooks.off('dnd5e.transformActorV2', hookId);
      }
    }

    async _onDropItem(
      event: DragEvent & { currentTarget: HTMLElement },
      document: Item5e,
    ): Promise<object | boolean | undefined> {
      const behavior = (event as any)._behavior;

      const sortKeyOverride =
        // ... sometimes, the caller's `event.target` is pretending to be an HTMLElement but lacks the full API.
        // Skip entirely when not an actual HTMLElement
        event.target instanceof HTMLElement
          ? ((event.target as HTMLElement)
              ?.closest<HTMLElement>('[data-sort-key]')
              ?.getAttribute('data-sort-key') ?? undefined)
          : undefined;

      const actor = this.inventorySource;

      if (!actor.isOwner || behavior === 'none') {
        return false;
      }

      // Handle moving out of container & item sorting
      if (behavior === 'move' && actor.uuid === document.parent?.uuid) {
        const removingFromContainer = !isNil(document.system.container);
        if (removingFromContainer) {
          await document.update({ 'system.container': null });
        }

        const itemData = document.toObject();

        const initialSortResult = await FoundryAdapter.onSortItemForActor(
          actor,
          event,
          itemData,
          !removingFromContainer,
          sortKeyOverride,
        );

        return initialSortResult;
      }

      return this._onDropCreateItems(event, [document], { behavior });
    }

    async _onDropCreateItems(
      event: Event,
      items: Item5e[],
      options: { behavior?: DropEffectValue | null } & Record<string, any> = {},
    ) {
      options.behavior ??= (event as any)._behavior;
      options.event ??= event;

      if (TidyHooks.dnd5eDropCreateItems(this, items, options) === false) {
        return [];
      }

      const itemsWithoutAdvancement = items.filter(
        (i) => !i.system.advancement?.size,
      );
      const multipleAdvancements =
        items.length - itemsWithoutAdvancement.length > 1;
      if (multipleAdvancements && !dnd5e.settings.disableAdvancements) {
        ui.notifications.warn(
          game.i18n.format('DND5E.WarnCantAddMultipleAdvancements'),
        );
        items = itemsWithoutAdvancement;
      }

      // Filter out items already in containers to avoid creating duplicates
      const containers = new Set(
        items
          .filter((i) => i.type === CONSTANTS.ITEM_TYPE_CONTAINER && i._id)
          .map((i) => i._id),
      );
      items = items.filter((i) => !containers.has(i.system.container));

      const actor = this.inventorySource;

      // Transform physical items from NPCs to their gear versions
      const gear = await Promise.all(
        items.map((i) =>
          i.actor?.system.isNPC && i.actor !== actor && i.system.asGear
            ? i.system.asGear()
            : i,
        ),
      );

      // Create the owned items & contents as normal
      const toCreate = await dnd5e.documents.Item5e.createWithContents(gear, {
        transformFirst: (item: Item5e) => {
          const options: Record<string, any> = {};

          if (item.pack) {
            options.compendiumUuid = item.uuid;
          }

          if (item instanceof foundry.abstract.Document) {
            item = item.toObject();
          }

          return this._onDropSingleItem(item, event, options);
        },
      });

      const created = await dnd5e.documents.Item5e.createDocuments(toCreate, {
        pack: actor.pack,
        parent: actor,
        keepId: true,
      });

      if (options.behavior === 'move') {
        items.forEach((i) => i?.delete({ deleteContents: true }));
      }
      return created;
    }

    /**
     * Handles dropping of a single item onto this character sheet.
     */
    async _onDropSingleItem(
      itemData: any,
      event: Event,
      options: { compendiumUuid?: string } = {},
    ): Promise<object | boolean> {
      const unsupportedItemTypes: Set<string> =
        //@ts-expect-error
        this.constructor.unsupportedItemTypes;

      const isSupportedItemType = !unsupportedItemTypes.has(itemData.type);

      // Check to make sure items of this type are allowed on this actor
      if (!isSupportedItemType) {
        ui.notifications.warn(
          game.i18n.format('DND5E.ACTOR.Warning.InvalidItem', {
            itemType: game.i18n.localize(CONFIG.Item.typeLabels[itemData.type]),
            actorType: game.i18n.localize(
              CONFIG.Actor.typeLabels[this.actor.type],
            ),
          }),
        );
        return false;
      }

      const isOnInventoryTab =
        this.element?.matches(
          `:has([data-tab-id="${CONSTANTS.TAB_ACTOR_INVENTORY}"].active)`,
        ) ?? false;

      // Create a Consumable spell scroll on the Inventory tab
      if (
        itemData.type === 'spell' &&
        (isOnInventoryTab ||
          this.actor.system.isVehicle ||
          this.actor.system.isGroup)
      ) {
        const creationOptions: Record<string, unknown> = {};

        if (settings.value.includeFlagsInSpellScrollCreation) {
          creationOptions.flags = itemData.flags;
        }

        const scroll = options.compendiumUuid
          ? await Item.implementation.createScrollFromCompendiumSpell(
              options.compendiumUuid,
              creationOptions,
            )
          : await Item.implementation.createScrollFromSpell(
              itemData,
              creationOptions,
            );

        return scroll?.toObject?.() ?? false;
      }

      // Clean up data
      this._onDropResetData(itemData);

      // Stack identical consumables
      const stacked = this._onDropStackConsumables(event, itemData, {});

      if (stacked) {
        return false;
      }

      // Bypass normal creation flow for any items with advancement
      if (
        this.actor.system.metadata?.supportsAdvancement &&
        !foundry.utils.isEmpty(itemData.system.advancement) &&
        !game.settings.get('dnd5e', 'disableAdvancements')
      ) {
        // Ensure that this item isn't violating the singleton rule
        const dataModel =
          CONFIG.Item.dataModels[
            itemData.type as keyof typeof CONFIG.Item.dataModels
          ];
        const singleton = dataModel?.metadata.singleton ?? false;
        if (singleton && this.actor.itemTypes[itemData.type].length) {
          ui.notifications.error(
            game.i18n.format('DND5E.ACTOR.Warning.Singleton', {
              itemType: game.i18n.localize(
                CONFIG.Item.typeLabels[itemData.type],
              ),
              actorType: game.i18n.localize(
                CONFIG.Actor.typeLabels[this.actor.type],
              ),
            }),
          );
          return false;
        }

        const manager =
          dnd5e.applications.advancement.AdvancementManager.forNewItem(
            this.actor,
            itemData,
          );

        if (manager.steps.length) {
          this._renderChild(manager);
          return false;
        }
      }

      // Let specific item types apply changes from a drop event
      CONFIG.Item.dataModels[
        itemData.type as keyof typeof CONFIG.Item.dataModels
      ]?.onDropCreate?.(event, this.actor, itemData);

      // Core finds target spell sections separately, but we have to find the section manually.
      // Adds support for multiclassing so that spells don't default to the original class' method.
      if (
        itemData.type === CONSTANTS.ITEM_TYPE_SPELL &&
        this.actor.system.isCreature
      ) {
        const target = event.target as HTMLElement | null;
        const method = target?.closest<HTMLElement>('[data-tidy-section-key]')
          ?.dataset['system.method'];

        if (method && method in CONFIG.DND5E.spellcasting) {
          itemData.system.method = method;
        }
      }

      return itemData;
    }

    /**
     * Stack identical consumables when a new one is dropped rather than creating a duplicate item.
     */
    _onDropStackConsumables(
      _event: Event,
      itemData: any,
      { container = null } = {},
    ): Promise<Item5e> | null {
      return FoundryAdapter.onDropStackConsumablesForActor(
        this.inventorySource,
        itemData,
        { container },
      );
    }

    /**
     * Reset certain pieces of data stored on items when they are dropped onto the actor.
     */
    _onDropResetData(itemData: any) {
      if (!itemData.system) return;
      ['attuned', 'equipped', 'prepared', 'crew.value'].forEach((k) =>
        foundry.utils.deleteProperty(itemData.system, k),
      );
    }

    /**
     * Handle dropping an Activity onto the sheet.
     * @param {DragEvent} event       The drag event.
     * @param {object} transfer       The dropped data.
     * @param {object} transfer.data  The Activity data.
     * @protected
     */
    async _onDropActivity(
      event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
      activity: Activity5e,
    ) {
      const targetItemId = event.target
        .closest('[data-item-id]')
        ?.getAttribute('data-item-id');

      const targetItem = this.actor.items.get(targetItemId);

      // Reordering
      if (!!targetItem && targetItem.uuid === activity.item?.uuid) {
        const source = targetItem.system.activities.get(activity._id);
        const targetId = event.target.closest<HTMLElement>(
          '.activity[data-activity-id]',
        )?.dataset.activityId;
        const target = targetItem.system.activities.get(targetId);
        if (!target || target === source) return;
        const siblings = targetItem.system.activities.filter(
          (a: any) => a._id !== activity._id,
        );
        const sortUpdates = foundry.utils.performIntegerSort(source, {
          target,
          siblings,
        });
        const updateData = Object.fromEntries(
          sortUpdates.map(
            ({ target, update }: { target: any; update: any }) => {
              return [target._id, { sort: update.sort }];
            },
          ),
        );
        targetItem.update({ 'system.activities': updateData });
      } else if (activity.constructor.availableForItem(targetItem) === false) {
        return;
      }
      // Copying/Moving
      else if (targetItem) {
        const behavior = this._dropBehavior(event, activity.toDragData());

        const createData = activity.toObject();
        delete createData._id;

        await targetItem.createActivity(createData.type, createData, {
          renderSheet: false,
        });

        if (behavior === 'move') {
          await activity.delete();
        }
      }
    }

    async _onDropFolder(
      event: DragEvent & { currentTarget: HTMLElement },
      document: Folder,
    ): Promise<object | boolean | undefined> {
      if (!this.inventorySource.isOwner || document.type !== 'Item') {
        return [];
      }

      const droppedItems: Item5e[] = await Promise.all(
        document.contents.map(async (item: any) => {
          if (!(item instanceof dnd5e.documents.Item5e))
            item = await fromUuid(item.uuid);
          return item;
        }),
      );

      return this._onDropCreateItems(event, droppedItems, {
        behavior: (event as any)._behavior,
      });
    }

    /* -------------------------------------------- */
    /*  Sheet Actions                               */
    /* -------------------------------------------- */

    static async #addOccupant(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const facilityType = target.closest<HTMLElement>('[data-facility-type]')
        ?.dataset.facilityType;
      const facilityId =
        target.closest<HTMLElement>('[data-facility-id]')?.dataset.facilityId;
      const prop = target.closest<HTMLElement>('[data-prop]')?.dataset.prop;

      if (!facilityType || !facilityId || !prop) {
        return;
      }

      await this.addOccupant(
        event,
        this.actor.items.get(facilityId),
        facilityType,
        prop,
      );
    }

    /* -------------------------------------------- */

    static async #decreaseInspiration(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const { uuid } =
        target.closest<HTMLElement>('[data-uuid]')?.dataset ?? {};
      const actor = uuid ? await fromUuid(uuid) : this.document;
      const inspirationSource =
        await CONFIG.TIDY5E.utils.actorInspiration.tryGetInspirationSource(
          actor,
        );
      return await inspirationSource?.change(-1);
    }

    /* -------------------------------------------- */

    static async #decreaseSlots(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const slot = target.closest<HTMLElement>('[data-slot]')?.dataset.slot;

      if (slot) {
        return await this._adjustSlots(slot, -1);
      }
    }

    _adjustSlots(slot: string, amount: number) {
      const prop = `system.spells.${slot}.value`;

      const existingValue = FoundryAdapter.getProperty<number>(
        this.document,
        prop,
      );

      if (!Number.isNumeric(existingValue)) {
        return;
      }

      return this.document.update({
        [prop]: existingValue + amount,
      });
    }

    /* -------------------------------------------- */

    /**
     * Handle finding an available item of a given type and drop/creating it to this sheet.
     */
    static async #findItem(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      if (!this.isEditable) {
        return;
      }

      const { classIdentifier, facilityType, itemType: type } = target.dataset;

      return this.findItem({
        event,
        type,
        facilityType,
        classIdentifier,
      });
    }

    /**
     * Handle finding an available item of a given type.
     */
    async findItem(args: {
      /** Any triggering event. Passed along to item creation. */
      event: Event;
      /** The item type, like "class", "race", "weapon", etc. */
      type?: string;
      /**
       * A class identifier such as "cleric" or "barbarian".
       * This constrains the compendium to subclasses of a specific class.
       */
      classIdentifier?: string;
      /** The type of facility, e.g., "special" or "basic" */
      facilityType?: string;
    }) {
      const { event, classIdentifier, facilityType, type } = args;

      const filters: Record<string, any> = {
        locked: { types: new Set([type]) },
      };

      if (classIdentifier) {
        filters.locked.additional = { class: { [classIdentifier]: 1 } };
      }

      if (type === 'class') {
        const existingIdentifiers = new Set(Object.keys(this.actor.classes));
        filters.locked.arbitrary = [
          {
            o: 'NOT',
            v: { k: 'system.identifier', o: 'in', v: existingIdentifiers },
          },
        ];
      }

      if (type === CONSTANTS.ITEM_TYPE_FACILITY && facilityType) {
        return await Bastion.addFacility({
          actor: this.actor,
          facilityType,
          event,
          detachOptions: this._detachOptions(),
          onSelected: (item, ev) =>
            this._onDropCreateItems(ev, [item], { behavior: 'copy' }),
        });
      }

      let result = await dnd5e.applications.CompendiumBrowser.selectOne(
        {
          filters,
        },
        this._detachOptions(),
      );

      if (result)
        this._onDropCreateItems(event, [
          new Item.implementation(
            game.items.fromCompendium(await fromUuid(result), { keepId: true }),
          ),
        ]);
    }

    /** Singleton types the actor already has (background/species) can't be browsed for. */
    _getBrowseAddDocumentItemTypes(
      tabId: string,
      datasetType?: string,
    ): string[] {
      return super
        ._getBrowseAddDocumentItemTypes(tabId, datasetType)
        .filter(
          (type) =>
            !CONFIG.Item.dataModels[type].metadata?.singleton ||
            !this.actor.itemTypes[type].length,
        );
    }

    async _browseAddDocument(args: {
      event: Event;
      tabId: string;
      data?: Record<string, any>;
    }) {
      if (!this.isEditable) {
        return;
      }

      const { type: datasetType, ...restDataSet } = args.data ?? {};

      const result = await ItemCompendiumBrowse.selectOne(
        this._getBrowseAddDocumentItemTypes(args.tabId, datasetType),
        this._detachOptions(),
      );

      const item = result ? await fromUuid(result) : null;

      if (!item) {
        return;
      }

      // Only section flags (custom section, advancement origin) are applied.
      // Otherwise section data like a spell section's level would overwrite
      // the new item's data
      const sectionFlags = Object.fromEntries(
        Object.entries(restDataSet).filter(([key]) => key.startsWith('flags.')),
      );

      // Pass the document so that container contents aren't missing
      const itemData = foundry.utils.isEmpty(sectionFlags)
        ? item
        : new Item.implementation(
            foundry.utils.mergeObject(
              game.items.fromCompendium(item, { keepId: true }),
              foundry.utils.expandObject(sectionFlags),
            ),
          );

      return this._onDropCreateItems(args.event, [itemData], {
        behavior: 'copy',
      });
    }

    async tryUseItem(item: Item5e, event: Event) {
      const config = { event };

      const suppressItemUse =
        TidyHooks.tidy5eSheetsActorPreUseItem(item, config) === false;

      if (suppressItemUse) {
        return;
      }

      return await item.use(config, {
        options: { sheet: item.parent?.sheet ?? item.container?.sheet },
      });
    }

    /* -------------------------------------------- */

    static async #increaseInspiration(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const { uuid } =
        target.closest<HTMLElement>('[data-uuid]')?.dataset ?? {};
      const actor = uuid ? await fromUuid(uuid) : this.document;
      const inspirationSource =
        await CONFIG.TIDY5E.utils.actorInspiration.tryGetInspirationSource(
          actor,
        );
      return await inspirationSource?.change(1);
    }

    /* -------------------------------------------- */

    static async #increaseSlots(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const slot = target.closest<HTMLElement>('[data-slot]')?.dataset.slot;

      if (slot) {
        return await this._adjustSlots(slot, 1);
      }
    }

    /* -------------------------------------------- */

    static async #refreshActor(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      return this.actor._rest({
        type: 'long',
        dialog: false,
        chat: false,
        newDay: true,
      });
    }

    /* -------------------------------------------- */

    static async #rest(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      this.actor.initiateRest({ type: target.dataset.type });
    }

    /* -------------------------------------------- */

    static async #restoreTransformation(this: Tidy5eActorSheetQuadroneBase) {
      this.actor.revertOriginalForm();
    }

    /* -------------------------------------------- */

    /**
     * Handle known rolls.
     * @param this the sheet instance
     * @param event the triggering event
     * @param target the target of the triggering event
     * @returns
     */
    static async #roll(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      if (this._roll(event, target) === false || !this.isEditable) {
        return;
      }

      switch (target.dataset.type) {
        case 'ability':
          const ability =
            target.closest<HTMLElement>('[data-ability]')?.dataset.ability;

          if (!ability) {
            warn(
              'Invalid ability roll. data-ability attribute value not found.',
            );
            return;
          }

          if (ability === 'concentration') {
            return this.actor.rollConcentration({ event, legacy: false });
          } else if (target.classList.contains('saving-throw')) {
            return this._rollSavingThrow({ ability, event });
          } else {
            return this._rollAbilityCheck({ ability, event });
          }
        case 'deathSave':
          return this.actor.rollDeathSave(
            { event, legacy: false },
            {
              options: {
                default: {
                  rollMode:
                    SettingsProvider.settings.defaultDeathSaveRoll.get(),
                },
              },
            },
          );
        case 'initiative':
          return this.actor.rollInitiativeDialog({ event });
        case 'skill':
          const skill = target.closest<HTMLElement>('[data-key]')?.dataset.key;
          if (!skill) {
            warn('Invalid skill roll. data-key attribute value not found.');
            return;
          }
          return this._rollSkill({ event, skill });
        case 'tool':
          const tool = target.closest<HTMLElement>('[data-key]')?.dataset.key;
          if (!tool) {
            warn('Invalid tool roll. data-key attribute value not found.');
            return;
          }
          return this.actor.rollToolCheck({
            event,
            tool,
          });
      }
    }

    /**
     * Perform the base actor ability check roll.
     * Allows for overriding for alternate handling.
     * @param options the options for making the roll
     * @returns
     */
    _rollAbilityCheck(options: { ability: string; event: Event }) {
      return this.actor.rollAbilityCheck(options);
    }

    /**
     * Perform the base actor saving throw.
     * Allows for overriding for alternate handling.
     * @param options the options for making the roll
     * @returns
     */
    _rollSavingThrow(args: { ability: string; event: Event }) {
      return this.actor.rollSavingThrow(args);
    }

    /**
     * Perform the base actor skill roll.
     * Allows for overriding for alternate handling.
     * @param options the options for making the roll
     * @returns
     */
    _rollSkill(args: { event: Event; skill: string }) {
      return this.actor.rollSkill(args);
    }

    /**
     * Handle rolling from the sheet.
     * @param {Event} event         Triggering click event.
     * @param {HTMLElement} target  Button that was clicked.
     * @returns {any}               Return `false` to prevent default behavior.
     * @protected
     */
    _roll(event: Event, target: HTMLElement): boolean | void {}

    /* -------------------------------------------- */

    static async #showArtwork(this: Tidy5eActorSheetQuadroneBase) {
      const { src } = await this._preparePortrait(
        this.actor,
        this._themeSettings,
      );

      this._renderChild(
        new foundry.applications.apps.ImagePopout({
          src,
          uuid: this.actor.uuid,
          window: { title: this.actor.name },
        }),
      );
    }

    /* -------------------------------------------- */

    static async #showConfiguration(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      if (this._showConfiguration(event, target) === false) {
        return;
      }

      if (target.dataset.trait) {
        const trait = target.dataset.trait;
        switch (trait) {
          case 'di':
          case 'dm':
          case 'dr':
          case 'dv':
            return FoundryAdapter.openDamagesConfig(this.actor, trait);
          case 'languages':
            return FoundryAdapter.renderLanguagesConfig(this.actor);
          case 'tool':
            return FoundryAdapter.renderToolsConfig(this.actor);
          case 'weapon':
            return FoundryAdapter.renderWeaponsConfig(this.actor);
          default:
            return FoundryAdapter.renderTraitsConfig(this.actor, trait, {
              width: 400,
            });
        }
      }

      switch (target.dataset.config) {
        case 'ability':
          const ability =
            target.closest<HTMLElement>('[data-ability]')?.dataset.ability;

          if (ability === 'concentration') {
            return FoundryAdapter.openConcentrationConfig(this.actor);
          }

          return FoundryAdapter.renderAbilityConfig(this.actor, ability);
        case 'armorClass':
          return FoundryAdapter.renderArmorConfig(this.actor);
        case 'creatureType':
          return this._renderChild(
            new dnd5e.applications.shared.CreatureTypeConfig(
              this.actor.system.details.race?.id
                ? { document: this.actor.system.details.race, keyPath: 'type' }
                : { document: this.actor },
            ),
          );
        case 'death':
          return FoundryAdapter.renderDeathConfig(this.actor);
        case 'hitDice':
          return FoundryAdapter.renderHitDiceConfig(this.actor);
        case 'hitPoints':
          return FoundryAdapter.renderHitPointsConfig(this.actor);
        case 'initiative':
          return FoundryAdapter.renderInitiativeConfig(this.actor);
        case 'movement':
        case 'senses':
          return FoundryAdapter.renderMovementSensesConfig(
            this.actor,
            target.dataset.config,
          );
        case 'skill':
          const skill = target.closest<HTMLElement>('[data-key]')?.dataset.key;

          if (skill) {
            return FoundryAdapter.renderSkillToolConfig(
              this.actor,
              'skills',
              skill,
            );
          }
        case 'skills':
          return FoundryAdapter.renderSkillsConfig(this.actor);
        case 'special-traits':
          return this.openSheetSettings(TidySheetSettingsTabIds.specialTraits);
        case 'tool':
          const tool = target.closest<HTMLElement>('[data-key]')?.dataset.key;

          if (tool) {
            return FoundryAdapter.renderSkillToolConfig(
              this.actor,
              'tool',
              tool,
            );
          }
        case 'source':
          return FoundryAdapter.renderSourceConfig(this.actor, 'system.source');
        case 'spellSlots':
          return FoundryAdapter.openSpellSlotsConfig(this.actor);
      }
    }

    /* -------------------------------------------- */

    /**
     * Handle opening a configuration application.
     * @param event         Triggering click event.
     * @param target  Button that was clicked.
     * @returns                Return `false` to prevent default behavior.
     * @abstract
     */
    _showConfiguration(event: Event, target: HTMLElement): boolean | void {}

    /* -------------------------------------------- */

    static async #toggleInspiration(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const { uuid } =
        target.closest<HTMLElement>('[data-uuid]')?.dataset ?? {};

      const actor = uuid ? await fromUuid(uuid) : this.document;

      const prop = 'system.attributes.inspiration';

      const inspired = FoundryAdapter.getProperty<boolean>(actor, prop);

      actor.update({
        [prop]: !inspired,
      });
    }

    /* -------------------------------------------- */

    static async #useFacility(
      this: Tidy5eActorSheetQuadroneBase,
      event: Event,
      target: HTMLElement,
    ) {
      const { facilityId } =
        target.closest<HTMLElement>('[data-facility-id]')?.dataset ?? {};

      Bastion.useFacility({
        actor: this.actor,
        facilityId,
        event,
        sheet: this,
      });
    }

    /* -------------------------------------------- */
    /* SheetTabCacheable
    /* -------------------------------------------- */

    onTabSelected(tabId: string) {
      this.currentTabId = tabId;
    }

    /* -------------------------------------------- */
    /* SheetExpandedItemsCacheable
    /* -------------------------------------------- */

    onItemToggled(itemId: string, isVisible: boolean, location: string) {
      const locationSet = this.expandedItems.getOrInsert(
        itemId,
        new Set<string>(),
      );

      if (isVisible) {
        locationSet?.add(location);
      } else {
        locationSet?.delete(location);

        // Drop entry once nothing is expanded to clear map entries
        if (locationSet?.size === 0) {
          this.expandedItems.delete(itemId);
        }
      }
    }
  }

  return Tidy5eActorSheetQuadroneBase;
}
