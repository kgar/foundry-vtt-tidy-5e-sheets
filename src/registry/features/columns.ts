import HtmlColumn from 'src/sheets/quadrone/item/columns/HtmlColumn.svelte';
import ActivityUsesColumn from 'src/sheets/quadrone/item/columns/ActivityUsesColumn.svelte';
import BastionCostColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionCostColumn.svelte';
import BastionFacilityNameColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionFacilityNameColumn.svelte';
import BastionMemberColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionMemberColumn.svelte';
import BastionOccupantCountColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionOccupantCountColumn.svelte';
import BastionOrderColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionOrderColumn.svelte';
import BastionProgressColumn from 'src/sheets/quadrone/actor/group-parts/bastions/columns/BastionProgressColumn.svelte';
import { calculateOccupancy } from 'src/features/facility/Bastion';
import type {
  ActivityColumnSpec,
  BastionFacilityColumnSpec,
  BastionOrderColumnSpec,
  ColumnSpecification,
  EffectColumnSpec,
  EncounterCombatantColumnSpec,
  EncounterMemberColumnSpec,
  GroupMemberColumnSpec,
  ItemAdvancementColumnSpec,
  ItemColumnSpec,
  VehicleCrewColumnSpec,
  VehicleDraftAnimalColumnSpec,
  VehiclePassengerColumnSpec,
} from 'src/types/columns.types';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import ActivityTimeColumn from 'src/sheets/quadrone/item/columns/ActivityTimeColumn.svelte';
import ActivityDamageFormulasColumn from 'src/sheets/quadrone/item/columns/ActivityDamageFormulasColumn.svelte';
import AdvancementValueColumn from 'src/sheets/quadrone/item/columns/AdvancementValueColumn.svelte';
import InlineCapacityBarColumn from 'src/sheets/quadrone/item/columns/InlineCapacityBarColumn.svelte';
import InlineCapacityTrackerColumn from 'src/sheets/quadrone/item/columns/InlineCapacityTrackerColumn.svelte';
import ItemUsesColumn from 'src/sheets/quadrone/item/columns/ItemUsesColumn.svelte';
import ItemDamageFormulasColumn from 'src/sheets/quadrone/item/columns/ItemDamageFormulasColumn.svelte';
import ItemPriceColumn from 'src/sheets/quadrone/item/columns/ItemPriceColumn.svelte';
import ItemQuantityColumn from 'src/sheets/quadrone/item/columns/ItemQuantityColumn.svelte';
import ItemRollColumn from 'src/sheets/quadrone/item/columns/ItemRollColumn.svelte';
import ItemTimeColumn from 'src/sheets/quadrone/item/columns/ItemTimeColumn.svelte';
import ItemWeightColumn from 'src/sheets/quadrone/item/columns/ItemWeightColumn.svelte';
import VehicleItemHpColumn from 'src/sheets/quadrone/item/columns/VehicleItemHpColumn.svelte';
import VehicleItemUsesColumn from 'src/sheets/quadrone/item/columns/VehicleItemUsesColumn.svelte';
import VehicleItemCrewColumn from 'src/sheets/quadrone/item/columns/VehicleItemCrewColumn.svelte';
import EffectSourceColumn from 'src/sheets/quadrone/item/columns/EffectSourceColumn.svelte';
import EffectDurationColumn from 'src/sheets/quadrone/item/columns/EffectDurationColumn.svelte';
import ItemRangeColumn from 'src/sheets/quadrone/item/columns/ItemRangeColumn.svelte';
import ItemTargetColumn from 'src/sheets/quadrone/item/columns/ItemTargetColumn.svelte';
import ItemRecoveryColumn from 'src/sheets/quadrone/item/columns/ItemRecoveryColumn.svelte';
import ItemFeatureSourceColumn from 'src/sheets/quadrone/item/columns/ItemFeatureSourceColumn.svelte';
import ItemSpellComponentsColumn from 'src/sheets/quadrone/item/columns/ItemSpellComponentsColumn.svelte';
import ItemSpellSchoolColumn from 'src/sheets/quadrone/item/columns/ItemSpellSchoolColumn.svelte';
import VehicleMemberCrColumn from 'src/sheets/quadrone/item/columns/VehicleMemberCrColumn.svelte';
import VehicleMemberHpColumn from 'src/sheets/quadrone/item/columns/VehicleMemberHpColumn.svelte';
import EncounterMemberCrColumn from 'src/sheets/quadrone/item/columns/EncounterMemberCrColumn.svelte';
import EncounterMemberQuantityColumn from 'src/sheets/quadrone/item/columns/EncounterMemberQuantityColumn.svelte';
import EncounterMemberInitiativeColumn from 'src/sheets/quadrone/item/columns/EncounterMemberInitiativeColumn.svelte';
import EncounterMemberQtyFormulaColumn from 'src/sheets/quadrone/item/columns/EncounterMemberQtyFormulaColumn.svelte';
import GroupMemberHpColumn from 'src/sheets/quadrone/item/columns/GroupMemberHpColumn.svelte';
import GroupXpColumn from 'src/sheets/quadrone/item/columns/GroupXpColumn.svelte';
import GroupMemberInspirationColumn from 'src/sheets/quadrone/item/columns/GroupMemberInspirationColumn.svelte';
import GroupMemberHdColumn from 'src/sheets/quadrone/item/columns/GroupMemberHdColumn.svelte';
import GroupMemberAcColumn from 'src/sheets/quadrone/item/columns/GroupMemberAcColumn.svelte';
import GroupMemberSpeedColumn from 'src/sheets/quadrone/item/columns/GroupMemberSpeedColumn.svelte';
import GroupCharacterXpColumn from 'src/sheets/quadrone/item/columns/GroupXpColumn.svelte';
import VehicleCrewMemberAssignedColumn from 'src/sheets/quadrone/item/columns/VehicleCrewMemberAssignedColumn.svelte';
import VehicleMemberQuantityColumn from 'src/sheets/quadrone/item/columns/VehicleMemberQuantityColumn.svelte';
import VehicleCrewAssignToColumn from 'src/sheets/quadrone/item/columns/VehicleCrewAssignToColumn.svelte';
import GroupVehicleCrewColumn from 'src/sheets/quadrone/item/columns/GroupVehicleCrewColumn.svelte';
import GroupVehicleDtColumn from 'src/sheets/quadrone/item/columns/GroupVehicleDtColumn.svelte';
import { systemSettings } from 'src/settings/settings.svelte';
import { CONSTANTS } from 'src/constants';
import type { TidyConfig } from 'src/types/registry.types';
import ProgressColumn from 'src/sheets/quadrone/item/columns/ProgressColumn.svelte';
import PrimaryNameColumn from 'src/sheets/quadrone/item/columns/PrimaryNameColumn.svelte';

export type TidyColumnsRegistry = ReturnType<typeof getColumnsRegistry>;

export function getColumnsRegistry() {
  return {
    activityUses: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.Uses'),
        }),
      },
      cell: {
        component: ActivityUsesColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
          rowContext: args.rowContext,
        }),
        classes: 'inline-uses',
      },
      widthRems: 5,
    } satisfies ActivityColumnSpec<
      typeof HtmlColumn,
      typeof ActivityUsesColumn
    >,
    activityTime: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Time'),
        }),
      },
      cell: {
        component: ActivityTimeColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
          rowContext: args.rowContext,
        }),
      },
      widthRems: 5,
    } satisfies ActivityColumnSpec<
      typeof HtmlColumn,
      typeof ActivityTimeColumn
    >,
    activityFormulas: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Formula'),
        }),
      },
      cell: {
        component: ActivityDamageFormulasColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
          rowContext: args.rowContext,
        }),
      },
      widthRems: 5,
    } satisfies ActivityColumnSpec<
      typeof HtmlColumn,
      typeof ActivityDamageFormulasColumn
    >,

    bastionFacilityOrder: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.FACILITY.FIELDS.order.label'),
        }),
      },
      cell: {
        component: BastionOrderColumn,
        props: (args) => ({
          orderKey: args.rowContext.progress.order,
          label:
            CONFIG.DND5E.facilities.orders[args.rowContext.progress.order]
              ?.label ?? args.rowContext.progress.order,
        }),
      },
      widthRems: 7,
    } satisfies BastionFacilityColumnSpec<
      typeof HtmlColumn,
      typeof BastionOrderColumn
    >,
    bastionFacilityProgress: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.FACILITY.Progress'),
        }),
      },
      cell: {
        component: BastionProgressColumn,
        props: (args) => ({
          progress: args.rowContext.progress,
        }),
      },
      widthRems: 10,
    } satisfies BastionFacilityColumnSpec<
      typeof HtmlColumn,
      typeof BastionProgressColumn
    >,
    bastionFacilityHirelings: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize(
            'DND5E.FACILITY.FIELDS.hirelings.max.label',
          ),
        }),
      },
      cell: {
        component: BastionOccupantCountColumn,
        props: (args) => ({
          occupancy: calculateOccupancy([args.rowContext], 'hirelings'),
        }),
      },
      widthRems: 5,
    } satisfies BastionFacilityColumnSpec<
      typeof HtmlColumn,
      typeof BastionOccupantCountColumn
    >,
    bastionFacilityDefenders: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize(
            'DND5E.FACILITY.FIELDS.defenders.max.label',
          ),
        }),
      },
      cell: {
        component: BastionOccupantCountColumn,
        props: (args) => ({
          occupancy: calculateOccupancy([args.rowContext], 'defenders'),
        }),
      },
      widthRems: 5,
    } satisfies BastionFacilityColumnSpec<
      typeof HtmlColumn,
      typeof BastionOccupantCountColumn
    >,

    bastionOrderProgress: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('TIDY5E.FACILITY.Progress.Label'),
        }),
      },
      cell: {
        component: BastionProgressColumn,
        props: (args) => ({ progress: args.rowContext.progress }),
      },
      widthRems: 10,
    } satisfies BastionOrderColumnSpec<
      typeof HtmlColumn,
      typeof BastionProgressColumn
    >,
    bastionOrderFacility: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('TYPES.Item.facility'),
        }),
      },
      cell: {
        component: BastionFacilityNameColumn,
        props: (args) => ({
          name: args.rowContext.facilityName,
          uuid: args.rowDocument.uuid,
        }),
      },
      widthRems: 8,
    } satisfies BastionOrderColumnSpec<
      typeof HtmlColumn,
      typeof BastionFacilityNameColumn
    >,
    bastionOrderPlayer: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('TYPES.Actor.character'),
        }),
      },
      cell: {
        component: BastionMemberColumn,
        props: (args) => ({ member: args.rowContext.member }),
      },
      widthRems: 10,
    } satisfies BastionOrderColumnSpec<
      typeof HtmlColumn,
      typeof BastionMemberColumn
    >,
    bastionOrderCost: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.Cost'),
        }),
      },
      cell: {
        component: BastionCostColumn,
        props: (args) => ({ cost: args.rowContext.cost }),
      },
      widthRems: 6,
    } satisfies BastionOrderColumnSpec<
      typeof HtmlColumn,
      typeof BastionCostColumn
    >,

    containerContentsCapacityBar: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: '' }),
      },
      cell: {
        component: InlineCapacityBarColumn,
        props: (args) => ({
          container: args.rowDocument,
          containerContents: args.rowContext?.containerContents,
        }),
        classes: 'text-cell',
      },
      widthRems: 7,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof InlineCapacityBarColumn
    >,
    containerContentsCapacityTracker: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: '' }),
      },
      cell: {
        component: InlineCapacityTrackerColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
        classes: 'text-cell',
      },
      widthRems: 7,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof InlineCapacityTrackerColumn
    >,
    containerContentsPrice: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Price') }),
      },
      cell: {
        component: ItemPriceColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5.5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemPriceColumn>,
    containerContentsQuantity: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.Quantity'),
        }),
      },
      cell: {
        component: ItemQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemQuantityColumn>,
    containerContentsTime: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Time'),
        }),
      },
      cell: {
        component: ItemTimeColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTimeColumn>,
    containerContentsUses: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,
    containerContentsWeight: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Weight') }),
      },
      cell: {
        component: ItemWeightColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemWeightColumn>,
    customItem: {},
    effectSource: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SOURCE.FIELDS.source.label'),
        }),
      },
      cell: {
        component: EffectSourceColumn,
        props: (args) => ({
          rowContext: args.rowContext,
        }),
      },
      widthRems: 8,
    } satisfies EffectColumnSpec<typeof HtmlColumn, typeof EffectSourceColumn>,
    effectDuration: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.Duration'),
        }),
      },
      cell: {
        component: EffectDurationColumn,
        props: (args) => ({
          rowContext: args.rowContext,
        }),
      },
      widthRems: 6,
    } satisfies EffectColumnSpec<
      typeof HtmlColumn,
      typeof EffectDurationColumn
    >,

    encounterCombatantCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: EncounterMemberCrColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 2.5,
    } satisfies EncounterCombatantColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberCrColumn
    >,
    encounterCombatantQuantity: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Quantity') }),
      },
      cell: {
        component: EncounterMemberQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4.75,
    } satisfies EncounterCombatantColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberQuantityColumn
    >,
    encounterCombatantInitiative: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Initiative') }),
      },
      cell: {
        component: EncounterMemberInitiativeColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4.5,
    } satisfies EncounterCombatantColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberInitiativeColumn
    >,
    encounterMemberCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: EncounterMemberCrColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 2.5,
    } satisfies EncounterMemberColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberCrColumn
    >,
    encounterMemberQuantity: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Quantity') }),
      },
      cell: {
        component: EncounterMemberQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4.75,
    } satisfies EncounterMemberColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberQuantityColumn
    >,
    encounterMemberQtyFormulaColumn: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Formula') }),
      },
      cell: {
        component: EncounterMemberQtyFormulaColumn,
        props: (args) => ({
          rowContext: args.rowContext,
        }),
      },
      widthRems: 4,
    } satisfies EncounterMemberColumnSpec<
      typeof HtmlColumn,
      typeof EncounterMemberQtyFormulaColumn
    >,
    encounterMemberHp: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.HP') }),
      },
      cell: {
        component: GroupMemberHpColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 2.5,
    } satisfies EncounterMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberHpColumn
    >,
    encounterMemberNpcXp: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.ExperiencePoints.Abbreviation'),
        }),
      },
      cell: {
        component: GroupXpColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
      condition: () =>
        systemSettings.value.levelingMode !==
        CONSTANTS.SYSTEM_SETTING_LEVELING_MODE_NO_XP,
    } satisfies EncounterMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupXpColumn
    >,
    featureCharges: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,
    featureRoll: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Roll'),
        }),
      },
      cell: {
        component: ItemRollColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.125,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRollColumn>,
    featureFormula: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Formula'),
        }),
      },
      cell: {
        component: ItemDamageFormulasColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof ItemDamageFormulasColumn
    >,
    featureRange: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Range'),
        }),
      },
      cell: {
        component: ItemRangeColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRangeColumn>,
    featureTarget: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Target'),
        }),
      },
      cell: {
        component: ItemTargetColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTargetColumn>,
    featureTime: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Time'),
        }),
      },
      cell: {
        component: ItemTimeColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTimeColumn>,
    featureUses: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,
    featureRecovery: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Recovery') }),
      },
      cell: {
        component: ItemRecoveryColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 6.25,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRecoveryColumn>,
    featureFeatureSource: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SOURCE.FIELDS.source.label'),
        }),
      },
      cell: {
        component: ItemFeatureSourceColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 6.25,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof ItemFeatureSourceColumn
    >,
    groupMemberCrew: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.VEHICLE.Crew.Label'),
        }),
      },
      cell: {
        component: GroupVehicleCrewColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
        classes: 'truncate',
      },
      widthRems: 3.75,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupVehicleCrewColumn
    >,
    groupMemberDt: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.HITPOINTS.DT.abbr'),
        }),
      },
      cell: {
        component: GroupVehicleDtColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
        classes: 'truncate',
      },
      widthRems: 3,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupVehicleDtColumn
    >,
    groupMemberInspiration: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Inspiration') }),
      },
      cell: {
        component: GroupMemberInspirationColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.75,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberInspirationColumn
    >,
    groupMemberHp: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.HP') }),
      },
      cell: {
        component: GroupMemberHpColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.75,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberHpColumn
    >,
    groupMemberHd: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.HitDie') }),
      },
      cell: {
        component: GroupMemberHdColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.75,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberHdColumn
    >,
    groupMemberSpeed: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Speed') }),
      },
      cell: {
        component: GroupMemberSpeedColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 3,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberSpeedColumn
    >,
    groupMemberAc: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.AC') }),
      },
      cell: {
        component: GroupMemberAcColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupMemberAcColumn
    >,
    groupMemberXp: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.ExperiencePoints.Abbreviation'),
        }),
      },
      cell: {
        component: GroupCharacterXpColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      condition: () =>
        systemSettings.value.levelingMode !==
        CONSTANTS.SYSTEM_SETTING_LEVELING_MODE_NO_XP,
      widthRems: 3.75,
    } satisfies GroupMemberColumnSpec<
      typeof HtmlColumn,
      typeof GroupCharacterXpColumn
    >,

    inventoryCapacityBar: {
      cell: {
        component: InlineCapacityBarColumn,
        props: (args) => ({
          container: args.rowDocument,
          containerContents: args.rowContext?.containerContents,
        }),
        classes: 'text-cell',
      },
      widthRems: 7,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof InlineCapacityBarColumn
    >,
    inventoryCapacityTracker: {
      cell: {
        component: InlineCapacityTrackerColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
        classes: 'text-cell',
      },
      widthRems: 7,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof InlineCapacityTrackerColumn
    >,
    inventoryCharges: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,
    inventoryFormula: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Formula'),
        }),
      },
      cell: {
        component: ItemDamageFormulasColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof ItemDamageFormulasColumn
    >,
    inventoryPrice: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Price') }),
      },
      cell: {
        component: ItemPriceColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5.5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemPriceColumn>,
    inventoryQuantity: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.Quantity'),
        }),
      },
      cell: {
        component: ItemQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemQuantityColumn>,
    inventoryRoll: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Roll'),
        }),
      },
      cell: {
        component: ItemRollColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.125,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRollColumn>,
    inventoryTime: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Time'),
        }),
      },
      cell: {
        component: ItemTimeColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTimeColumn>,
    inventoryUses: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,
    inventoryVehicleItemHp: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.HP') }),
      },
      cell: {
        component: VehicleItemHpColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof VehicleItemHpColumn>,
    inventoryVehicleItemUses: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: VehicleItemUsesColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof VehicleItemUsesColumn>,
    inventoryVehicleItemCrew: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.VEHICLE.Crew.Label'),
        }),
      },
      cell: {
        component: VehicleItemCrewColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
          rowContext: args.rowContext,
        }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof VehicleItemCrewColumn>,
    inventoryWeight: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Weight') }),
      },
      cell: {
        component: ItemWeightColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemWeightColumn>,

    itemAdvancementValue: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Value') }),
      },
      cell: {
        component: AdvancementValueColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
    } satisfies ItemAdvancementColumnSpec<
      typeof HtmlColumn,
      typeof AdvancementValueColumn
    >,

    spellComponents: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Components') }),
      },
      cell: {
        component: ItemSpellComponentsColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5.625,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof ItemSpellComponentsColumn
    >,
    spellFormula: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Formula'),
        }),
      },
      cell: {
        component: ItemDamageFormulasColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<
      typeof HtmlColumn,
      typeof ItemDamageFormulasColumn
    >,
    spellRange: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Range'),
        }),
      },
      cell: {
        component: ItemRangeColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRangeColumn>,
    spellRecovery: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Recovery') }),
      },
      cell: {
        component: ItemRecoveryColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 6.25,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRecoveryColumn>,
    spellRoll: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Roll'),
        }),
      },
      cell: {
        component: ItemRollColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3.125,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemRollColumn>,
    spellSchool: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: `<i class="fa-solid fa-cauldron" data-tooltip="DND5E.SpellSchool"></i>`,
        }),
      },
      cell: {
        component: ItemSpellSchoolColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 2.5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemSpellSchoolColumn>,
    spellTarget: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Target'),
        }),
      },
      cell: {
        component: ItemTargetColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 5,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTargetColumn>,
    spellTime: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.SpellHeader.Time'),
        }),
      },
      cell: {
        component: ItemTimeColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemTimeColumn>,
    spellUses: {
      header: {
        component: HtmlColumn,
        props: () => ({ html: FoundryAdapter.localize('DND5E.Uses') }),
      },
      cell: {
        component: ItemUsesColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
        classes: 'inline-uses',
      },
      widthRems: 4,
    } satisfies ItemColumnSpec<typeof HtmlColumn, typeof ItemUsesColumn>,

    vehicleAssignedCrewCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: VehicleMemberCrColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 3,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberCrColumn
    >,
    vehicleAssignedCrewHp: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('TIDY5E.VEHICLE.Equipment.HP.Label'),
        }),
      },
      cell: {
        component: VehicleMemberHpColumn,
        props: (args) => ({ rowDocument: args.rowDocument }),
      },
      widthRems: 4,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberHpColumn
    >,
    vehicleAssignedCrewAssigned: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.VEHICLE.Crew.Assigned'),
        }),
      },
      cell: {
        component: VehicleCrewMemberAssignedColumn,
        props: (args) => ({ rowContext: args.rowContext }),
      },
      widthRems: 10,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleCrewMemberAssignedColumn
    >,

    vehicleDraftAnimalCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: VehicleMemberCrColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies VehicleDraftAnimalColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberCrColumn
    >,
    vehicleDraftAnimalHp: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('TIDY5E.VEHICLE.Equipment.HP.Label'),
        }),
      },
      cell: {
        component: VehicleMemberHpColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies VehicleDraftAnimalColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberHpColumn
    >,

    vehiclePassengerCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: VehicleMemberCrColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies VehiclePassengerColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberCrColumn
    >,
    vehiclePassengerQty: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.QuantityAbbr'),
        }),
      },
      cell: {
        component: VehicleMemberQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies VehiclePassengerColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberQuantityColumn
    >,

    vehicleUnassignedCrewCr: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.AbbreviationCR'),
        }),
      },
      cell: {
        component: VehicleMemberCrColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 3,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberCrColumn
    >,
    vehicleUnassignedCrewQty: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('DND5E.QuantityAbbr'),
        }),
      },
      cell: {
        component: VehicleMemberQuantityColumn,
        props: (args) => ({
          rowContext: args.rowContext,
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 5,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleMemberQuantityColumn
    >,
    vehicleUnassignedCrewAssignTo: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize(
            'TIDY5E.VEHICLE.Member.Action.AssignTo',
          ),
        }),
      },
      cell: {
        component: VehicleCrewAssignToColumn,
        props: (args) => ({
          rowDocument: args.rowDocument,
        }),
      },
      widthRems: 10,
    } satisfies VehicleCrewColumnSpec<
      typeof HtmlColumn,
      typeof VehicleCrewAssignToColumn
    >,
    progress: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: FoundryAdapter.localize('Progress'),
        }),
      },
      cell: {
        component: ProgressColumn,
        props: (args: any) => ({
          value: args.value,
          max: args.max,
          class: args.class,
          unit: args.unit,
        }),
      },
      widthRems: 10,
    } satisfies ColumnSpecification<
      any,
      any,
      any,
      any,
      typeof HtmlColumn,
      typeof ProgressColumn
    >,
    primaryName: {
      header: {
        component: HtmlColumn,
        props: () => ({
          html: 'TODO',
        }),
      },
      cell: {
        component: PrimaryNameColumn,
        props: (args: any) => ({
          name: args.name,
        }),
      },
      widthRems: 1,
    } satisfies ColumnSpecification<
      any,
      any,
      any,
      any,
      typeof HtmlColumn,
      typeof PrimaryNameColumn
    >,
  };
}

export function getColumnPartitions(): TidyConfig['columns']['partitions'] {
  return {
    activity: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            activityUses: { order: 100, priority: 500 },
            activityTime: { order: 200, priority: 400 },
            activityFormulas: { order: 300, priority: 300 },
          },
        },
      },
    },
    bastionFacility: {
      [CONSTANTS.SHEET_TYPE_GROUP]: {
        [CONSTANTS.TAB_GROUP_BASTIONS]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            bastionFacilityOrder: { order: 100, priority: 400 },
            bastionFacilityProgress: { order: 200, priority: 500 },
            bastionFacilityHirelings: { order: 300, priority: 200 },
            bastionFacilityDefenders: { order: 400, priority: 300 },
          },
        },
      },
    },
    bastionOrder: {
      [CONSTANTS.SHEET_TYPE_GROUP]: {
        [CONSTANTS.TAB_GROUP_BASTIONS]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            bastionOrderProgress: { order: 100, priority: 500 },
            bastionOrderFacility: { order: 200, priority: 300 },
            bastionOrderPlayer: { order: 300, priority: 400 },
            // bastionOrderCost: { order: 400, priority: 100 },
          },
        },
      },
    },
    containerContents: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.ITEM_TYPE_CONSUMABLE]: {
            containerContentsUses: { order: 100, priority: 300 },
            containerContentsTime: { order: 200, priority: 500 },
            containerContentsPrice: { order: 300, priority: 200 },
            containerContentsQuantity: { order: 400, priority: 400 },
            containerContentsWeight: { order: 500, priority: 100 },
          },
          [CONSTANTS.ITEM_TYPE_CONTAINER]: {
            containerContentsCapacityTracker: { order: 100, priority: 200 },
            containerContentsCapacityBar: { order: 200, priority: 100 },
          },
          [CONSTANTS.ITEM_TYPE_LOOT]: {
            containerContentsPrice: { order: 100, priority: 200 },
            containerContentsQuantity: { order: 200, priority: 300 },
            containerContentsWeight: { order: 300, priority: 100 },
          },
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            containerContentsUses: { order: 100, priority: 400 },
            containerContentsTime: { order: 200, priority: 500 },
            containerContentsPrice: { order: 300, priority: 100 },
            containerContentsQuantity: { order: 400, priority: 300 },
            containerContentsWeight: { order: 500, priority: 200 },
          },
        },
      },
    },
    customItem: {},
    effect: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            effectSource: { order: 100, priority: 100 },
            effectDuration: { order: 200, priority: 200 },
          },
        },
      },
    },
    encounterCombatant: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            encounterCombatantCr: { order: 100, priority: 100 },
            encounterCombatantQuantity: { order: 200, priority: 200 },
            encounterCombatantInitiative: { order: 300, priority: 300 },
          },
        },
      },
    },
    encounterMember: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            encounterMemberCr: { order: 100, priority: 500 },
            encounterMemberQuantity: { order: 400, priority: 500 },
            encounterMemberQtyFormulaColumn: { order: 400, priority: 500 },
            encounterMemberHp: { order: 300, priority: 300 },
            encounterMemberNpcXp: { order: 400, priority: 500 },
          },
        },
      },
    },
    feature: {
      [CONSTANTS.SHEET_TYPE_CHARACTER]: {
        [CONSTANTS.TAB_ACTOR_ACTIONS]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            featureCharges: { order: 100, priority: 500 },
            featureRoll: { order: 200, priority: 400 },
            featureFormula: { order: 300, priority: 600 },
            featureRange: { order: 400, priority: 300 },
            featureTarget: { order: 500, priority: 200 },
            featureTime: { order: 600, priority: 250 },
          },
        },
        [CONSTANTS.TAB_CHARACTER_FEATURES]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            featureUses: { order: 100, priority: 500 },
            featureTime: { order: 200, priority: 400 },
            featureRecovery: { order: 400, priority: 200 },
            featureFeatureSource: { order: 500, priority: 100 },
          },
        },
      },
      [CONSTANTS.SHEET_TYPE_NPC]: {
        [CONSTANTS.TAB_STATBLOCK]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            featureRecovery: { order: 100, priority: 400 },
            featureUses: { order: 200, priority: 600 },
            featureRoll: { order: 300, priority: 800 },
            featureFormula: { order: 400, priority: 700 },
            featureRange: { order: 500, priority: 300 },
            featureTarget: { order: 600, priority: 800 },
            featureTime: { order: 700, priority: 800 },
          },
        },
      },
      [CONSTANTS.SHEET_TYPE_VEHICLE]: {
        [CONSTANTS.TAB_STATBLOCK]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            featureRecovery: { order: 100, priority: 400 },
            featureUses: { order: 200, priority: 600 },
            featureRoll: { order: 300, priority: 800 },
            featureFormula: { order: 400, priority: 700 },
            featureRange: { order: 500, priority: 300 },
            featureTarget: { order: 600, priority: 800 },
            featureTime: { order: 700, priority: 800 },
          },
        },
      },
    },
    groupMember: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.SHEET_TYPE_CHARACTER]: {
            groupMemberHp: { order: 100, priority: 500 },
            groupMemberHd: { order: 200, priority: 100 },
            groupMemberAc: { order: 300, priority: 200 },
            groupMemberSpeed: { order: 400, priority: 100 },
            groupMemberXp: { order: 500, priority: 300 },
            groupMemberInspiration: { order: 600, priority: 400 },
          },
          [CONSTANTS.SHEET_TYPE_NPC]: {
            groupMemberHp: { order: 100, priority: 400 },
            groupMemberHd: { order: 200, priority: 100 },
            groupMemberAc: { order: 300, priority: 200 },
            groupMemberSpeed: { order: 400, priority: 100 },
            groupMemberXp: { order: 400, priority: 300 },
          },
          [CONSTANTS.SHEET_TYPE_VEHICLE]: {
            groupMemberHp: { order: 100, priority: 400 },
            groupMemberAc: { order: 200, priority: 300 },
            groupMemberDt: { order: 300, priority: 200 },
            groupMemberCrew: { order: 400, priority: 100 },
          },
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            groupMemberHp: { order: 100, priority: 500 },
            groupMemberHd: { order: 200, priority: 100 },
            groupMemberAc: { order: 300, priority: 200 },
            groupMemberSpeed: { order: 400, priority: 100 },
            groupMemberXp: { order: 500, priority: 300 },
            groupMemberInspiration: { order: 600, priority: 400 },
          },
        },
      },
    },
    inventory: {
      [CONSTANTS.SHEET_TYPE_NPC]: {
        [CONSTANTS.TAB_STATBLOCK]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            inventoryRecovery: { order: 100, priority: 400 },
            inventoryUses: { order: 200, priority: 600 },
            inventoryRoll: { order: 300, priority: 800 },
            inventoryFormula: { order: 400, priority: 700 },
            inventoryRange: { order: 500, priority: 300 },
            inventoryTarget: { order: 600, priority: 800 },
            inventoryTime: { order: 700, priority: 800 },
          },
        },
      },
      [CONSTANTS.SHEET_TYPE_VEHICLE]: {
        [CONSTANTS.TAB_STATBLOCK]: {
          [CONSTANTS.ITEM_TYPE_WEAPON]: {
            inventoryVehicleItemHp: { order: 100, priority: 100 },
            inventoryVehicleItemUses: { order: 200, priority: 100 },
            inventoryVehicleItemCrew: { order: 300, priority: 80 },
          },
          [CONSTANTS.ITEM_TYPE_EQUIPMENT]: {
            inventoryVehicleItemHp: { order: 100, priority: 100 },
            inventoryVehicleItemUses: { order: 200, priority: 100 },
            inventoryVehicleItemCrew: { order: 300, priority: 80 },
          },
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            inventoryRecovery: { order: 100, priority: 400 },
            inventoryUses: { order: 200, priority: 600 },
            inventoryRoll: { order: 300, priority: 800 },
            inventoryFormula: { order: 400, priority: 700 },
            inventoryRange: { order: 500, priority: 300 },
            inventoryTarget: { order: 600, priority: 800 },
            inventoryTime: { order: 700, priority: 800 },
          },
        },
        [CONSTANTS.TAB_ACTOR_INVENTORY]: {
          [CONSTANTS.ITEM_TYPE_WEAPON]: {
            inventoryUses: { order: 100, priority: 400 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryPrice: { order: 300, priority: 100 },
            inventoryQuantity: { order: 400, priority: 300 },
            inventoryWeight: { order: 500, priority: 200 },
          },
        },
      },
      [CONSTANTS.SHEET_TYPE_GROUP]: {
        [CONSTANTS.TAB_ACTOR_INVENTORY]: {
          [CONSTANTS.ITEM_TYPE_WEAPON]: {
            inventoryUses: { order: 100, priority: 400 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryPrice: { order: 300, priority: 100 },
            inventoryQuantity: { order: 400, priority: 300 },
            inventoryWeight: { order: 500, priority: 200 },
          },
        },
      },
      [CONSTANTS.SHEET_TYPE_ENCOUNTER]: {
        [CONSTANTS.TAB_ACTOR_INVENTORY]: {
          [CONSTANTS.ITEM_TYPE_WEAPON]: {
            inventoryUses: { order: 100, priority: 400 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryPrice: { order: 300, priority: 100 },
            inventoryQuantity: { order: 400, priority: 300 },
            inventoryWeight: { order: 500, priority: 200 },
          },
        },
      },
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.ITEM_TYPE_CONSUMABLE]: {
            inventoryUses: { order: 100, priority: 300 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryPrice: { order: 300, priority: 200 },
            inventoryQuantity: { order: 400, priority: 400 },
            inventoryWeight: { order: 500, priority: 100 },
          },
          [CONSTANTS.ITEM_TYPE_CONTAINER]: {
            inventoryCapacityTracker: { order: 100, priority: 200 },
            inventoryCapacityBar: { order: 200, priority: 100 },
          },
          [CONSTANTS.ITEM_TYPE_LOOT]: {
            inventoryPrice: { order: 100, priority: 200 },
            inventoryQuantity: { order: 200, priority: 300 },
            inventoryWeight: { order: 300, priority: 100 },
          },
          [CONSTANTS.ITEM_TYPE_WEAPON]: {
            inventoryCharges: { order: 100, priority: 400 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryRoll: { order: 300, priority: 700 },
            inventoryFormula: { order: 400, priority: 600 },
            inventoryPrice: { order: 500, priority: 100 },
            inventoryQuantity: { order: 600, priority: 300 },
            inventoryWeight: { order: 700, priority: 200 },
          },
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            inventoryUses: { order: 100, priority: 400 },
            inventoryTime: { order: 200, priority: 500 },
            inventoryPrice: { order: 300, priority: 100 },
            inventoryQuantity: { order: 400, priority: 300 },
            inventoryWeight: { order: 500, priority: 200 },
          },
        },
      },
    },
    itemAdvancement: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            itemAdvancementValue: { order: 600, priority: 250 },
          },
        },
      },
    },
    spell: {
      [CONSTANTS.SHEET_TYPE_NPC]: {
        [CONSTANTS.TAB_ACTOR_SPELLBOOK]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            spellUses: { order: 100, priority: 400 },
            spellComponents: { order: 100, priority: 200 },
            spellSchool: { order: 200, priority: 100 },
            spellTime: { order: 300, priority: 500 },
            spellTarget: { order: 400, priority: 300 },
            spellRange: { order: 500, priority: 600 },
            spellRoll: { order: 600, priority: 700 },
          },
        },
      },
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            spellUses: { order: 100, priority: 200 },
            spellComponents: { order: 100, priority: 300 },
            spellSchool: { order: 200, priority: 100 },
            spellTime: { order: 300, priority: 500 },
            spellTarget: { order: 400, priority: 400 },
            spellRange: { order: 500, priority: 600 },
            spellRoll: { order: 600, priority: 700 },
          },
        },
      },
    },
    vehicleAssignedCrew: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            vehicleAssignedCrewCr: { priority: 100, order: 100 },
            vehicleAssignedCrewHp: { priority: 200, order: 200 },
            vehicleAssignedCrewAssigned: { priority: 300, order: 300 },
          },
        },
      },
    },
    vehicleDraftAnimal: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            vehicleDraftAnimalCr: { priority: 100, order: 100 },
            vehicleDraftAnimalHp: { priority: 200, order: 200 },
          },
        },
      },
    },
    vehiclePassenger: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            vehiclePassengerCr: { priority: 100, order: 100 },
            vehiclePassengerQty: { priority: 200, order: 200 },
          },
        },
      },
    },
    vehicleUnassignedCrew: {
      [CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT]: {
        [CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT]: {
          [CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT]: {
            vehicleUnassignedCrewCr: { priority: 100, order: 100 },
            vehicleUnassignedCrewQty: { priority: 200, order: 200 },
            vehicleUnassignedCrewAssignTo: { priority: 300, order: 300 },
          },
        },
      },
    },
  };
}
