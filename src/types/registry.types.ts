import type { Component } from 'svelte';
// TODO: Use a sheets barrel
import type { Tidy5eCharacterSheetQuadrone } from 'src/sheets/quadrone/Tidy5eCharacterSheetQuadrone.svelte';
import type { Tidy5eItemSheetQuadrone } from 'src/sheets/quadrone/Tidy5eItemSheetQuadrone.svelte';
import type { Tidy5eEncounterSheetQuadrone } from 'src/sheets/quadrone/Tidy5eEncounterSheetQuadrone.svelte';
import type { Tidy5eGroupSheetQuadrone } from 'src/sheets/quadrone/Tidy5eGroupSheetQuadrone.svelte';
import type { Tidy5eNpcSheetQuadrone } from 'src/sheets/quadrone/Tidy5eNpcSheetQuadrone.svelte';
import type { Tidy5eVehicleSheetQuadrone } from 'src/sheets/quadrone/Tidy5eVehicleSheetQuadrone.svelte';
import type { Tidy5eContainerSheetQuadrone } from 'src/sheets/quadrone/Tidy5eContainerSheetQuadrone.svelte';
import type { ColumnPartitions } from './columns.types';
import type { Actor5e, InspirationSource } from './types';
import type { Item5e } from './item.types';
import type { ThemeFilterData, ThemeSettings } from 'src/theme/theme.types';
import type { FilterDescription } from 'src/foundry/dnd5e.types';

export const SYMBOLS = {
  all: Symbol('all'),
  generated: Symbol('generated'),
  readme: Symbol('readme'),
};
import type { Tidy5eFactionSheetQuadrone } from 'src/sheets/quadrone/Tidy5eFactionSheetQuadrone.svelte';
import type { TidyDialog } from 'src/features/dialog/TidyDialog.svelte';
import type { RegisteredTableBlock } from 'src/api/api.blocks.types';
import type { ConfiguredTabFooterAction } from 'src/runtime/types';
import type { TidyColumnsRegistry, TidyRowActionsRegistry } from 'src/registry';
import type { ComponentWithProps } from 'src/utils/component';

/**
 * `CONFIG.TIDY5E`, the configuration backbone of Tidy 5e Sheets. Contains runtime data, components,
 * and any data needed to apply dynamic configuration to the module.
 *
 * Update this data from a script or macro while running a Foundry world with Tidy 5e Sheets active
 * to override its configurations.
 *
 * @category Configuration
 */
export type TidyConfig = {
  applications: {
    actor: {
      Tidy5eCharacterSheetQuadrone: typeof Tidy5eCharacterSheetQuadrone;
      Tidy5eEncounterSheetQuadrone: typeof Tidy5eEncounterSheetQuadrone;
      Tidy5eFactionSheetQuadrone: typeof Tidy5eFactionSheetQuadrone;
      Tidy5eGroupSheetQuadrone: typeof Tidy5eGroupSheetQuadrone;
      Tidy5eNpcSheetQuadrone: typeof Tidy5eNpcSheetQuadrone;
      Tidy5eVehicleSheetQuadrone: typeof Tidy5eVehicleSheetQuadrone;
    };
    item: {
      Tidy5eItemSheetQuadrone: typeof Tidy5eItemSheetQuadrone;
      Tidy5eContainerSheetQuadrone: typeof Tidy5eContainerSheetQuadrone;
    };
    TidyDialog: typeof TidyDialog;
    // anything else?
  };
  blocks: {
    entries: Map<EntryId, ConfiguredBlock>;
    partitions: Record<
      DocumentName,
      Record<DocumentType, Record<TabId, string[]>>
    >;
  };

  columns: {
    entries: TidyColumnsRegistry & {
      [key: string]: unknown;
    };
    /**
     * Partitions for Tidy Columns. Update these partitions at runtime to control sort order,
     * visibility priority, and inclusion/exclusion at the full hierarchy of Foundry granularity:
     * Document Name, Document Type, Tab ID, and Section Key.
     *
     * For each level, if no suitable partition is found, Tidy sometimes uses a default fallback
     * partition, keyed as `tidy5e-sheet-default`
     */
    partitions: {
      /** Partitions for activity columns. */
      activity: ColumnPartitions;
      /** Partitions for group bastion member facility columns. */
      bastionFacility: ColumnPartitions;
      /** Partitions for group bastion orders table columns. */
      bastionOrder: ColumnPartitions;
      /** Partitions for container contents columns. */
      containerContents: ColumnPartitions;
      /** Partitions for custom item columns. */
      customItem: ColumnPartitions;
      /** Partitions for effect columns. */
      effect: ColumnPartitions;
      /** Partitions for encounter combatant columns. */
      encounterCombatant: ColumnPartitions;
      /** Partitions for encounter member columns. */
      encounterMember: ColumnPartitions;
      /** Partitions for feature columns. */
      feature: ColumnPartitions;
      /** Partitions for group member columns. */
      groupMember: ColumnPartitions;
      /** Partitions for inventory (consumable, equipment, weapon, etc.) columns. */
      inventory: ColumnPartitions;
      /** Partitions for item advancement columns. */
      itemAdvancement: ColumnPartitions;
      /** Partitions for spell columns. */
      spell: ColumnPartitions;
      /** Partitions for a vehicle's assigned crew columns. */
      vehicleAssignedCrew: ColumnPartitions;
      /** Partitions for a vehicle's draft animal columns. */
      vehicleDraftAnimal: ColumnPartitions;
      /** Partitions for a vehicle's passenger columns. */
      vehiclePassenger: ColumnPartitions;
      /** Partitions for a vehicle's unassigned crew columns. */
      vehicleUnassignedCrew: ColumnPartitions;
    };
  };
  components: TidyComponentRegistry;
  description: string;
  item: {
    descriptions: TidyItemDescriptionRegistry;
    toggles: TidyItemToggleRegistry;
  };
  /**
   * A registry of row actions that can be partitioned.
   * At runtime, replace row action entries here to have them replaced wholesale
   * in all Tidy Sheets where they appear.
   */
  rowActions: {
    /** Row action configurations. */
    entries: TidyRowActionsRegistry;
    /**
     * Partitions for Tidy Row Actions. Update these partitions at runtime to control sort order
     * and whether a row action will be included.
     *
     * - Order of keys denotes the order that the row actions will appear in the table.
     * - Including or excluding a key controls whether the row action will be rendered at all.
     *   Excluded keys' row action condition callbacks are not even evaluated. They're just completely excluded.
     */
    partitions: {
      /** Partitions for activity row actions. */
      activity: EntryId[];
      /** Partitions for container contents row actions. */
      containerContents: EntryId[];
      /** Partitions for effect row actions. */
      effect: EntryId[];
      /** Partitions for encounter combatant row actions. */
      encounterCombatant: EntryId[];
      /** Partitions for encounter member row actions. */
      encounterMember: EntryId[];
      /** Partitions for feature row actions. */
      feature: EntryId[];
      /** Partitions for group member row actions. */
      groupMember: EntryId[];
      /** Partitions for inventory (consumable, equipment, weapon, etc.) row actions. */
      inventory: EntryId[];
      /** Partitions for item advancement row actions. */
      itemAdvancement: EntryId[];
      /** Partitions for spell row actions. */
      spell: EntryId[];
      /** Partitions for a vehicle's assigned crew row actions. */
      vehicleAssignedCrew: EntryId[];
      /** Partitions for a vehicle's draft animal row actions. */
      vehicleDraftAnimal: EntryId[];
      /** Partitions for a vehicle's passenger row actions. */
      vehiclePassenger: EntryId[];
      /** Partitions for a vehicle's unassigned crew row actions. */
      vehicleUnassignedCrew: EntryId[];
    };
  };
  symbols: TidySymbolRegistry;
  worldThemes: TidyThemeRegistry;
  worldThemeDefault?: WorldThemeSettingConfig;
  tabFooterActions: {
    entries: Map<EntryId, ConfiguredTabFooterAction>;
    partitions: Record<
      DocumentName,
      Record<DocumentType, Record<TabId, string[]>>
    >;
  };
  utils: TidyPublicUtils;

  // to do: tabs
  // to do: filters
  // to do: sort
  // to do: headerControls
  // to do: customContent
  // to do: customActorTraits
  // to do: inspiration
  // to do: tabDocumentTypes
};

export type ConfiguredBlock =
  ConfiguredTableBlock; /* & FutureConfiguredBlockTypesHere */

export type ConfiguredTableBlock = RegisteredTableBlock;

// TODO: find a better home someday

export type RenderableBlock<
  TComponent extends Component<any, any, any> = Component<any, any, any>,
> = ComponentWithProps<TComponent>;

/**
 * A collection of reusable svelte components across Tidy's configurable features.
 * Use these components when a configuration calls for a component.
 *
 * @category Configuration
 */
export type TidyComponentRegistry = {
  columns: Record<string, Component<any>>;
  /** Components for the Row Actions feature. */
  rowActions: Record<string, Component<any>>;
};

export type TidyPublicUtils = {
  actorInspiration: {
    tryGetInspirationSource: (
      actor: Actor5e,
    ) => Promise<InspirationSource | undefined>;
  };
  getTabIdFromElement: (
    element: HTMLElement | null | undefined,
  ) => string | null;
  getTabIdFromEvent: (event: Event) => string | null;
  theme: {
    getWorldTheme: (document?: Actor5e | Item5e) => ThemeSettings;
    prepareThemeFilterData: (doc: Actor5e | Item5e) => ThemeFilterData;
  };
};

export type TidySymbolRegistry = {
  /** A symbol to represent all types or entities in a given mapping, such as "all actor types" or "all item subtypes" */
  all: symbol;
  /** A symbol to represent readme materials for a given config object. */
  readme: symbol;
  /** A symbol to denot that a config object is generated and should be updated through hooks or other API means, as specified by the symbol's object value. */
  generated: symbol;
};

export type TidyThemeRegistry = Record<
  DocumentName,
  Record<DocumentType, WorldThemeSettingConfig[]>
>;

export type WorldThemeSettingConfig = {
  /** A unique identifier, usually generated by Tidy during settings management, to denote which world theme this is. */
  id: string;
  /** A display name for the world theme. */
  name: string;
  /** The intended priority order of this theme setting. The UI reflects this sort order during settings management. */
  sort: number;
  /** The actual theme settings. */
  settings: Partial<ThemeSettings>;
  /**
   * An optional filter to be evaluated when determining which theme should apply.
   * It is meant to be structured like the a dnd5e system FilterDescription or a FilterDescription array.
   */
  filter?: FilterDescription | FilterDescription[];
};

type ItemType = string;
type DescriptionId = string;

export type RegisteredItemDescription = {
  label: string;
  visible?: (item: Item5e) => boolean;
  field: string;
  onChange?: (item: Item5e, description: string) => Promise<any>;
  editable?: (item: Item5e) => boolean;
};

export type TidyItemDescriptionRegistry = Record<
  ItemType,
  Record<DescriptionId, RegisteredItemDescription>
>;

type ToggleId = string;

export type RegisteredItemToggle = {
  label: string;
  icon?: string;
  active?: (item: Item5e) => boolean;
  editable?: (item: Item5e) => boolean;
  onChange?: (item: Item5e) => Promise<any>;
  field?: string;
  visible?: (item: Item5e) => boolean;
};

export type TidyItemToggleRegistry = Record<
  ItemType,
  Record<ToggleId, RegisteredItemToggle>
>;

/**
 * The unique identifier of a given entry in config.
 * Entry IDs can have a simple conceptual name, but
 * they should be prefixed with
 * - your module name, or
 * - your own personalized prefix if you
 *   are not integrating from a module.
 *
 * @example for a module
 * `better-macguffins--quantity-column`
 *
 * @example for a one-off integration script
 * `yourNameHere-integrations--quantity-column`
 */
export type EntryId = string;

/**
 * A document name.
 *
 * @example Actor
 * @example Item
 */
export type DocumentName = string;

/**
 * A document sub-type.
 *
 * @example character
 * @example weapon
 */
export type DocumentType = string;

/**
 * A tab ID.
 *
 * @example inventory
 * @example effects
 */
export type TabId = string;
