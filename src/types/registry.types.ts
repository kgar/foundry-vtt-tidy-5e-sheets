import type { Component } from 'svelte';
import type {
  ActivityRowAction,
  ItemAdvancementRowAction,
  VehicleCrewRowAction,
  VehicleDraftAnimalRowAction,
  EffectRowAction,
  EncounterCombatantMemberRowAction,
  EncounterMemberRowAction,
  GroupMemberRowAction,
  ItemRowAction,
  VehiclePassengerRowAction,
} from './row-actions.types';
// TODO: Use a sheets barrel
import type { Tidy5eCharacterSheetQuadrone } from 'src/sheets/quadrone/Tidy5eCharacterSheetQuadrone.svelte';
import type { Tidy5eItemSheetQuadrone } from 'src/sheets/quadrone/Tidy5eItemSheetQuadrone.svelte';
import type { Tidy5eEncounterSheetQuadrone } from 'src/sheets/quadrone/Tidy5eEncounterSheetQuadrone.svelte';
import type { Tidy5eGroupSheetQuadrone } from 'src/sheets/quadrone/Tidy5eGroupSheetQuadrone.svelte';
import type { Tidy5eNpcSheetQuadrone } from 'src/sheets/quadrone/Tidy5eNpcSheetQuadrone.svelte';
import type { Tidy5eVehicleSheetQuadrone } from 'src/sheets/quadrone/Tidy5eVehicleSheetQuadrone.svelte';
import type { Tidy5eContainerSheetQuadrone } from 'src/sheets/quadrone/Tidy5eContainerSheetQuadrone.svelte';
import type {
  ActivityColumnSpec,
  BastionFacilityColumnSpec,
  BastionOrderColumnSpec,
  ColumnPartitions,
  EffectColumnSpec,
  EncounterCombatantColumnSpec,
  EncounterMemberColumnSpec,
  GroupMemberColumnSpec,
  ItemAdvancementColumnSpec,
  ItemColumnSpec,
  VehicleCrewColumnSpec,
  VehicleDraftAnimalColumnSpec,
  VehiclePassengerColumnSpec,
} from './columns.types';
import type { Actor5e, InspirationSource } from './types';
import type { Item5e } from './item.types';
import type { Tidy5eFactionSheetQuadrone } from 'src/sheets/quadrone/Tidy5eFactionSheetQuadrone.svelte';
import type { RegisteredTableBlock } from 'src/api/api.blocks.types';
import type { ConfiguredTabFooterAction } from 'src/runtime/types';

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
    // anything else?
  };
  blocks: {
    entries: Map<EntryId, ConfiguredBlock>;
    partitions: Record<
      DocumentName,
      Record<DocumentType, Record<TabId, string[]>>
    >;
  };
  components: TidyComponentRegistry;
  description: string;
  features: TidyFeatureRegistry;
  item: {
    descriptions: TidyItemDescriptionRegistry;
    toggles: TidyItemToggleRegistry;
  };
  partitions: TidyPartitionRegistry;
  tabFooterActions: {
    entries: Map<EntryId, ConfiguredTabFooterAction>;
    partitions: Record<
      DocumentName,
      Record<DocumentType, Record<TabId, string[]>>
    >;
  };
  utils: TidyPublicUtils;
};

export type ConfiguredBlock =
  ConfiguredTableBlock; /* & FutureConfiguredBlockTypesHere */

export type ConfiguredTableBlock = RegisteredTableBlock;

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

/**
 * A collection of features that can be configured and extended.
 */
export type TidyFeatureRegistry = {
  /** Configure columns for Tidy's tables. */
  columns: TidyColumnRegistry;
  /** Configure row actions for Tidy's tables. */
  rowActions: TidyRowActionRegistry;
  // to do: tabs
  // to do: filters
  // to do: sort
  // to do: headerControls
  // to do: customContent
  // to do: customActorTraits
  // to do: inspiration
  // to do: tabDocumentTypes
  // to do: etc.
};

export type TidyColumnRegistry = {
  /** Columns for activities. */
  activity: Record<string, ActivityColumnSpec>;
  /** Columns for group bastion member facility rows. */
  bastionFacility: Record<string, BastionFacilityColumnSpec>;
  /** Columns for group bastion orders table. */
  bastionOrder: Record<string, BastionOrderColumnSpec>;
  /** Columns for container contents. */
  containerContents: Record<string, ItemColumnSpec>;
  /**
   * Columns for unspecified custom item types, meant for integrating modules
   * with custom item types to register their columns here.
   */
  customItem: Record<string, ItemColumnSpec>;
  /** Columns for effects. */
  effect: Record<string, EffectColumnSpec>;
  /** Columns for encounter combatants. */
  encounterCombatant: Record<string, EncounterCombatantColumnSpec>;
  /** Columns for encounter members. */
  encounterMember: Record<string, EncounterMemberColumnSpec>;
  /** Columns for features. */
  feature: Record<string, ItemColumnSpec>;
  /** Columns for group members. */
  groupMember: Record<string, GroupMemberColumnSpec>;
  /** Columns for inventory (consumable, equipment, weapon, etc.)s. */
  inventory: Record<string, ItemColumnSpec>;
  /** Columns for item advancements. */
  itemAdvancement: Record<string, ItemAdvancementColumnSpec>;
  /** Columns for spells. */
  spell: Record<string, ItemColumnSpec>;
  /** Columns for a vehicle's assigned crews. */
  vehicleAssignedCrew: Record<string, VehicleCrewColumnSpec>;
  /** Columns for a vehicle's draft animals. */
  vehicleDraftAnimal: Record<string, VehicleDraftAnimalColumnSpec>;
  /** Columns for a vehicle's passengers. */
  vehiclePassenger: Record<string, VehiclePassengerColumnSpec>;
  /** Columns for a vehicle's unassigned crews. */
  vehicleUnassignedCrew: Record<string, VehicleCrewColumnSpec>;
};

/**
 * The organization schemes for Tidy's features. Each feature can have a different approach
 * to partitioning. Partition data is designed to contain "keys" from the relevant Tidy feature.
 * If the feature does not exist in the relevant Tidy feature area of config, the key will be ignored
 * during processing.
 *
 * @category Configuration
 */
export type TidyPartitionRegistry = {
  /**
   * Partitions for Tidy Columns. Update these partitions at runtime to control sort order,
   * visibility priority, and inclusion/exclusion at the full hierarchy of Foundry granularity:
   * Document Name, Document Type, Tab ID, and Section Key.
   *
   * For each level, if no suitable partition is found, Tidy sometimes uses a default fallback
   * partition, keyed as `tidy5e-sheet-default`
   */
  columns: {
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

  /**
   * Partitions for Tidy Row Actions. Update these partitions at runtime to control sort order
   * and whether a row action will be included.
   *
   * - Order of keys denotes the order that the row actions will appear in the table.
   * - Including or excluding a key controls whether the row action will be rendered at all.
   *   Excluded keys' row action condition callbacks are not even evaluated. They're just completely excluded.
   */
  rowActions: {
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

/**
 * A registry of row actions that can be partitioned.
 * At runtime, replace row action entries here to have them replaced wholesale
 * in all Tidy Sheets where they appear.
 *
 * @category Configuration
 */
export type TidyRowActionRegistry = {
  /** Row actions for activities. */
  activity: Record<EntryId, ActivityRowAction>;
  /** Row actions for container contents. */
  containerContents: Record<EntryId, ItemRowAction>;
  /** Row actions for effects. */
  effect: Record<EntryId, EffectRowAction>;
  /** Row actions for encounter combatants. */
  encounterCombatant: Record<EntryId, EncounterCombatantMemberRowAction>;
  /** Row actions for encounter members. */
  encounterMember: Record<EntryId, EncounterMemberRowAction>;
  /** Row actions for features. */
  feature: Record<EntryId, ItemRowAction>;
  /** Row actions for group members. */
  groupMember: Record<EntryId, GroupMemberRowAction>;
  /** Row actions for inventory (consumable, equipment, weapon, etc.)s. */
  inventory: Record<EntryId, ItemRowAction>;
  /** Row actions for item advancements. */
  itemAdvancement: Record<EntryId, ItemAdvancementRowAction>;
  /** Row actions for spells. */
  spell: Record<EntryId, ItemRowAction>;
  /** Row actions for a vehicle's assigned crews. */
  vehicleAssignedCrew: Record<EntryId, VehicleCrewRowAction>;
  /** Row actions for a vehicle's draft animals. */
  vehicleDraftAnimal: Record<EntryId, VehicleDraftAnimalRowAction>;
  /** Row actions for a vehicle's passengers. */
  vehiclePassenger: Record<EntryId, VehiclePassengerRowAction>;
  /** Row actions for a vehicle's unassigned crews. */
  vehicleUnassignedCrew: Record<EntryId, VehicleCrewRowAction>;
};

export type RowActionRegistryDomain =
  keyof CONFIG['TIDY5E']['features']['rowActions'];

export type RowActionOf<D extends RowActionRegistryDomain> =
  CONFIG['TIDY5E']['features']['rowActions'][D][keyof CONFIG['TIDY5E']['features']['rowActions'][D]];

export type ColumnRegistryDomain =
  keyof CONFIG['TIDY5E']['features']['columns'];

export type ColumnOf<D extends ColumnRegistryDomain> =
  CONFIG['TIDY5E']['features']['columns'][D][keyof CONFIG['TIDY5E']['features']['columns'][D]];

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
