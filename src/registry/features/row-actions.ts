import type {
  ActivityRowAction,
  EffectRowAction,
  EncounterCombatantMemberRowAction,
  EncounterMemberRowAction,
  GroupMemberRowAction,
  ItemAdvancementRowAction,
  ItemRowAction,
  TableRowAction,
  VehicleCrewRowAction,
  VehicleDraftAnimalRowAction,
  VehiclePassengerRowAction,
} from 'src/types/row-actions.types';
import AttuneButton from 'src/components/table-quadrone/table-buttons/AttuneButton.svelte';
import CharacterSheetTabToggleButton from 'src/components/table-quadrone/table-buttons/CharacterSheetTabToggleButton.svelte';
import DeleteButton from 'src/components/table-quadrone/table-buttons/DeleteButton.svelte';
import DeleteEncounterEntityButton from 'src/components/table-quadrone/table-buttons/DeleteEncounterEntityButton.svelte';
import EditButton from 'src/components/table-quadrone/table-buttons/EditButton.svelte';
import EffectToggleButton from 'src/components/table-quadrone/table-buttons/EffectToggleButton.svelte';
import EncounterAddAsCombatPlaceholder from 'src/components/table-quadrone/table-buttons/EncounterAddAsCombatPlaceholder.svelte';
import EncounterCombatInclusionToggle from 'src/components/table-quadrone/table-buttons/EncounterCombatInclusionToggle.svelte';
import EncounterCombatVisibilityToggle from 'src/components/table-quadrone/table-buttons/EncounterCombatVisibilityToggle.svelte';
import EquipButton from 'src/components/table-quadrone/table-buttons/EquipButton.svelte';
import GenericActionButton from 'src/components/table-quadrone/table-buttons/GenericActionButton.svelte';
import MenuButton from 'src/components/table-quadrone/table-buttons/MenuButton.svelte';
import OpenActivityButton from 'src/components/table-quadrone/table-buttons/OpenActivityButton.svelte';
import SpellButton from 'src/components/table-quadrone/table-buttons/SpellButton.svelte';
import { CONSTANTS } from 'src/constants';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import type { TidyConfig } from 'src/types/registry.types';

export type TidyRowActionsRegistry = ReturnType<
  typeof getRowActionsRegistry
> & { [key: string]: TableRowAction<any, any, any> };

export function getRowActionsRegistry() {
  return {
    activityEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.activity }),
    } satisfies ActivityRowAction<typeof EditButton>,
    activityDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.activity,
      }),
    } satisfies ActivityRowAction<typeof DeleteButton>,
    activityMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies ActivityRowAction<typeof MenuButton>,
    containerContentsEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.item }),
    } satisfies ItemRowAction<typeof EditButton>,
    containerContentsDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.item,
      }),
    } satisfies ItemRowAction<typeof DeleteButton>,
    containerContentsToggleSheetTab: {
      component: CharacterSheetTabToggleButton,
      condition: (args) =>
        // TODO: remove doc type logic after partitioning
        args.sheetDocument.system.isCharacter &&
        args.data.usesSheetTab &&
        args.data.editable &&
        !args.data.unlocked,
      props: (args) => ({
        doc: args.item,
        ctx: args.ctx,
      }),
    } satisfies ItemRowAction<typeof CharacterSheetTabToggleButton>,
    containerContentsMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies ItemRowAction<typeof MenuButton>,

    effectToggle: {
      component: EffectToggleButton,
      props: (args) => ({
        effect: args.effect,
      }),
      condition: (args) =>
        args.sheetDocument.documentName === CONSTANTS.DOCUMENT_NAME_ACTOR ||
        args.rowDocument.type !== CONSTANTS.EFFECT_TYPE_ENCHANTMENT,
    } satisfies EffectRowAction<typeof EffectToggleButton>,
    effectEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.effect }),
    } satisfies EffectRowAction<typeof EditButton>,
    effectDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.effect,
      }),
    } satisfies EffectRowAction<typeof DeleteButton>,
    effectMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies EffectRowAction<typeof MenuButton>,

    encounterCombatantAddAsPlaceholder: {
      component: EncounterAddAsCombatPlaceholder,
      condition: (args) => args.data.editable,
      props: () => ({}),
    } satisfies EncounterCombatantMemberRowAction<
      typeof EncounterAddAsCombatPlaceholder
    >,
    encounterCombatantToggleVisibility: {
      component: EncounterCombatVisibilityToggle,
      condition: (args) => args.data.editable,
      props: (args) => ({
        rowContext: args,
      }),
    } satisfies EncounterCombatantMemberRowAction<
      typeof EncounterCombatVisibilityToggle
    >,
    encounterCombatantToggleInclusion: {
      component: EncounterCombatInclusionToggle,
      condition: (args) => args.data.editable,
      props: (args) => ({
        rowContext: args,
      }),
    } satisfies EncounterCombatantMemberRowAction<
      typeof EncounterCombatInclusionToggle
    >,
    encounterCombatantDelete: {
      component: DeleteEncounterEntityButton,

      condition: (args) => args.data.unlocked,
      props: (args) => ({
        rowContext: args,
      }),
    } satisfies EncounterCombatantMemberRowAction<
      typeof DeleteEncounterEntityButton
    >,
    encounterCombatantMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies EncounterCombatantMemberRowAction<typeof MenuButton>,

    encounterMemberRemove: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'removeMember',
        'data-uuid': args.actor.uuid,
        iconClasses: 'fa-solid fa-trash fa-fw',
        tooltip: FoundryAdapter.localize('DND5E.Group.Action.Remove'),
      }),
    } satisfies EncounterMemberRowAction<typeof GenericActionButton>,
    encounterMemberMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies EncounterMemberRowAction<typeof MenuButton>,

    featureEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.item }),
    } satisfies ItemRowAction<typeof EditButton>,
    featureDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.item,
      }),
    } satisfies ItemRowAction<typeof DeleteButton>,
    featureToggleSheetTab: {
      component: CharacterSheetTabToggleButton,
      condition: (args) =>
        // TODO: remove doc type logic after partitioning
        args.sheetDocument.system.isCharacter &&
        args.data.usesSheetTab &&
        args.data.editable &&
        !args.data.unlocked,
      props: (args) => ({
        doc: args.item,
        ctx: args.ctx,
      }),
    } satisfies ItemRowAction<typeof CharacterSheetTabToggleButton>,
    featureMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies ItemRowAction<typeof MenuButton>,

    groupMemberRemove: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'removeMember',
        'data-uuid': args.actor.uuid,
        iconClasses: 'fa-solid fa-trash fa-fw',
        tooltip: FoundryAdapter.localize('DND5E.Group.Action.Remove'),
      }),
    } satisfies GroupMemberRowAction<typeof GenericActionButton>,
    groupMemberMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies GroupMemberRowAction<typeof MenuButton>,

    inventoryEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.item }),
    } satisfies ItemRowAction<typeof EditButton>,
    inventoryDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.item,
      }),
    } satisfies ItemRowAction<typeof DeleteButton>,
    inventoryAttune: {
      component: AttuneButton,
      condition: (args) =>
        args.data.editable &&
        !args.data.unlocked &&
        args.rowDocument.system.identified !== false &&
        // TODO: remove doc type logic after partitioning
        (args.sheetDocument.system.isCharacter ||
          args.sheetDocument.system.isNPC) &&
        FoundryAdapter.isAttunementApplicable(args.rowDocument),
      props: (args) => ({
        doc: args.item,
        ctx: args.ctx,
      }),
    } satisfies ItemRowAction<typeof AttuneButton>,
    inventoryEquip: {
      component: EquipButton,
      props: (args) => ({ doc: args.item }),
      condition: (args) =>
        args.data.editable &&
        !args.data.unlocked &&
        // TODO: remove doc type logic after partitioning
        (args.sheetDocument.system.isCharacter ||
          args.sheetDocument.system.isNPC) &&
        'equipped' in args.rowDocument.system,
    } satisfies ItemRowAction<typeof EquipButton>,
    inventoryToggleSheetTab: {
      component: CharacterSheetTabToggleButton,
      condition: (args) =>
        // TODO: remove doc type logic after partitioning
        args.sheetDocument.system.isCharacter &&
        args.data.usesSheetTab &&
        args.data.editable &&
        !args.data.unlocked,
      props: (args) => ({
        doc: args.item,
        ctx: args.ctx,
      }),
    } satisfies ItemRowAction<typeof CharacterSheetTabToggleButton>,
    inventoryMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies ItemRowAction<typeof MenuButton>,

    itemAdvancementEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.item.system.advancement?.get(args.id),
      }),
    } satisfies ItemAdvancementRowAction<typeof EditButton>,
    itemAdvancementDelete: {
      component: DeleteButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        doc: args.item.system.advancement?.get(args.id),
        deleteFn: () =>
          args.item.system.advancement
            ?.get(args.id)
            ?.deleteDialog({ sheet: args.item }),
      }),
    } satisfies ItemAdvancementRowAction<typeof DeleteButton>,
    itemAdvancementMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '.advancement-item',
      }),
    } satisfies ItemAdvancementRowAction<typeof MenuButton>,

    vehicleAssignedCrewUnassign: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'unassignCrew',
        'data-member-uuid': args.actor.uuid,
        'data-item-uuid': args.ctx?.assignedTo?.uuid,
        iconClasses: 'fa-solid fa-user-minus',
        tooltip: FoundryAdapter.localize('TIDY5E.CONTEXTMENU.Action.Unassign'),
      }),
    } satisfies VehicleCrewRowAction<typeof GenericActionButton>,
    vehicleAssignedCrewMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies VehicleCrewRowAction<typeof MenuButton>,

    vehicleDraftAnimalRemove: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'removeDraftAnimal',
        'data-uuid': args.actor.uuid,
        iconClasses: 'fa-solid fa-trash fa-fw',
        tooltip: FoundryAdapter.localize('TIDY5E.COMMON.Action.RemoveNamed', {
          name: FoundryAdapter.localize(
            'TIDY5E.VEHICLE.Member.DraftAnimal.Title.one',
          ),
        }),
      }),
    } satisfies VehicleDraftAnimalRowAction<typeof GenericActionButton>,
    vehicleDraftAnimalMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies VehicleDraftAnimalRowAction<typeof MenuButton>,

    vehiclePassengerRemove: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'removePassengers',
        'data-uuid': args.actor.uuid,
        iconClasses: 'fa-solid fa-trash fa-fw',
        tooltip: FoundryAdapter.localize('TIDY5E.COMMON.Action.RemoveNamed', {
          name: FoundryAdapter.localize('DND5E.VEHICLE.Crew.Passengers'),
        }),
      }),
    } satisfies VehiclePassengerRowAction<typeof GenericActionButton>,
    vehiclePassengerMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies VehiclePassengerRowAction<typeof MenuButton>,

    spellSpell: {
      component: SpellButton,
      condition: (args) =>
        args.data.editable &&
        !args.rowDocument.system.linkedActivity &&
        // TODO: remove doc type logic after partitioning
        (args.sheetDocument.system.isCharacter ||
          args.sheetDocument.system.isNPC),
      props: (args) => ({ doc: args.item }),
    } satisfies ItemRowAction<typeof SpellButton>,
    spellEdit: {
      component: EditButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({ doc: args.item }),
    } satisfies ItemRowAction<typeof EditButton>,
    spellDelete: {
      component: DeleteButton,
      props: (args) => ({
        doc: args.item,
      }),
      condition: (args) =>
        args.data.unlocked && !args.rowDocument.system.linkedActivity,
    } satisfies ItemRowAction<typeof DeleteButton>,
    spellOpenActivity: {
      component: OpenActivityButton,
      props: (args) => ({
        doc: args.item,
      }),
      condition: (args) =>
        args.data.unlocked && !!args.rowDocument.system.linkedActivity,
    } satisfies ItemRowAction<typeof OpenActivityButton>,
    spellToggleSheetTab: {
      component: CharacterSheetTabToggleButton,
      condition: (args) =>
        // TODO: remove doc type logic after partitioning
        args.sheetDocument.system.isCharacter &&
        args.data.usesSheetTab &&
        args.data.editable &&
        !args.data.unlocked,
      props: (args) => ({
        doc: args.item,
        ctx: args.ctx,
      }),
    } satisfies ItemRowAction<typeof CharacterSheetTabToggleButton>,
    spellMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies ItemRowAction<typeof MenuButton>,

    vehicleUnassignedCrewRemove: {
      component: GenericActionButton,
      condition: (args) => args.data.unlocked,
      props: (args) => ({
        'data-action': 'removeUnassignedCrew',
        'data-uuid': args.actor.uuid,
        iconClasses: 'fa-solid fa-trash fa-fw',
        tooltip: FoundryAdapter.localize('TIDY5E.COMMON.Action.RemoveNamed', {
          name: FoundryAdapter.localize('TIDY5E.VEHICLE.Crew.Unassigned.Title'),
        }),
      }),
    } satisfies VehicleCrewRowAction<typeof GenericActionButton>,
    vehicleUnassignedCrewMenu: {
      component: MenuButton,
      props: () => ({
        targetSelector: '[data-context-menu]',
      }),
    } satisfies VehicleCrewRowAction<typeof MenuButton>,
  };
}

export function getRowActionPartitions(): TidyConfig['rowActions']['partitions'] {
  return {
    activity: ['activityEdit', 'activityDelete', 'activityMenu'],
    containerContents: [
      'containerContentsEdit',
      'containerContentsDelete',
      'containerContentsToggleSheetTab',
      'containerContentsMenu',
    ],
    effect: ['effectToggle', 'effectEdit', 'effectDelete', 'effectMenu'],
    encounterCombatant: [
      'encounterCombatantAddAsPlaceholder',
      'encounterCombatantToggleVisibility',
      'encounterCombatantToggleInclusion',
      'encounterCombatantDelete',
      'encounterCombatantMenu',
    ],
    encounterMember: ['encounterMemberRemove', 'encounterMemberMenu'],
    feature: [
      'featureEdit',
      'featureDelete',
      'featureToggleSheetTab',
      'featureMenu',
    ],
    groupMember: ['groupMemberRemove', 'groupMemberMenu'],
    inventory: [
      'inventoryEdit',
      'inventoryDelete',
      'inventoryAttune',
      'inventoryEquip',
      'inventoryToggleSheetTab',
      'inventoryMenu',
    ],
    itemAdvancement: [
      'itemAdvancementEdit',
      'itemAdvancementDelete',
      'itemAdvancementMenu',
    ],
    spell: [
      'spellSpell',
      'spellEdit',
      'spellDelete',
      'spellOpenActivity',
      'spellToggleSheetTab',
      'spellMenu',
    ],
    vehicleAssignedCrew: [
      'vehicleAssignedCrewUnassign',
      'vehicleAssignedCrewMenu',
    ],
    vehicleDraftAnimal: ['vehicleDraftAnimalRemove', 'vehicleDraftAnimalMenu'],
    vehiclePassenger: ['vehiclePassengerRemove', 'vehiclePassengerMenu'],
    vehicleUnassignedCrew: [
      'vehicleUnassignedCrewRemove',
      'vehicleUnassignedCrewMenu',
    ],
  };
}
