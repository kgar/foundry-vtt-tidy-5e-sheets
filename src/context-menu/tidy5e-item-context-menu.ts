import { isItemInActionList } from 'src/features/actions/actions.svelte';
import { CONSTANTS } from 'src/constants';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import { SettingsProvider } from 'src/settings/settings.svelte';
import type { Item5e } from 'src/types/item.types';
import { TidyFlags } from 'src/foundry/TidyFlags';
import type { ContextMenuEntry } from 'src/foundry/foundry.types';
import { isNil } from 'src/utils/data';
import { TidyHooks } from 'src/foundry/TidyHooks';
import { SectionSelectorApplication } from 'src/applications/section-selector/SectionSelectorApplication.svelte';
import { SheetSections } from 'src/features/sections/SheetSections';
import { SheetPinsProvider } from 'src/features/sheet-pins/SheetPinsProvider';
import type {
  ActionItemInclusionMode,
  AggregatePinTabInfo,
} from 'src/types/types';
import { ActorInspirationRuntime } from 'src/runtime/actor/ActorInspirationRuntime.svelte';

export function configureItemContextMenu(element: HTMLElement, app: any) {
  const id = element.closest('[data-item-id]')?.getAttribute('data-item-id');

  let item =
    app.document.type === CONSTANTS.ITEM_TYPE_CONTAINER
      ? app.document.system.getContainedItem(id)
      : (app.inventorySource ?? app.document).items?.get(id);

  // Parts of ContextMenu doesn't play well with promises, so don't show menus for containers in packs
  if (!item || item instanceof Promise) return;

  ui.context.menuItems = getItemContextOptions(app, item, element);

  TidyHooks.dnd5eGetItemContextOptions(item, ui.context.menuItems);
}

/**
 * Prepare an array of context menu options which are available for owned Item documents.
 * @param {Item5e} item                   The Item for which the context menu is activated
 * @returns {ContextMenuEntry[]}          An array of context menu options offered for the Item
 * @returns                               Context menu options.
 */
export function getItemContextOptions(
  app: any,
  item: Item5e,
  element: HTMLElement,
): ContextMenuEntry[] {
  const compendiumLocked = game.packs.get(item.pack)?.locked;
  const itemParent = item.actor ? item.actor : item.parent;
  const itemParentIsActor =
    itemParent?.documentName === CONSTANTS.DOCUMENT_NAME_ACTOR;
  const isCharacter = itemParentIsActor && itemParent.system.isCharacter;

  const isInFavorites = !!element.closest('.favorites');

  const tabId = CONFIG.TIDY5E.utils.getTabIdFromElement(element);

  const showActionSectionConfig = SheetSections.showActionSectionConfig(
    item.parent,
  );

  let options: ContextMenuEntry[] = [];

  // Common - these are standard options, or they're options that Tidy offers which interface with standard foundry behaviors.

  options.push({
    label: 'TIDY5E.CONTEXTMENU.Action.View',
    icon: '<i class="fas fa-eye fa-fw"></i>',
    group: 'common',
    onClick: () =>
      app._renderChild(item.sheet, { mode: CONSTANTS.SHEET_MODE_PLAY }),
  });

  options.push({
    label: 'TIDY5E.CONTEXTMENU.Action.Edit',
    icon: '<i class="fa-solid fa-pen-to-square fa-fw"></i>',
    visible: () => item.isOwner && !FoundryAdapter.isLockedInCompendium(item),
    group: 'common',
    onClick: () =>
      app._renderChild(item.sheet, { mode: CONSTANTS.SHEET_MODE_EDIT }),
  });

  if (
    !!CONFIG.DND5E.attunementTypes[
      item.system.attunement as keyof typeof CONFIG.DND5E.attunementTypes
    ] &&
    !FoundryAdapter.concealDetails(item)
  ) {
    options.push({
      label: item.system.attuned
        ? 'TIDY5E.CONTEXTMENU.Action.Unattune'
        : 'TIDY5E.CONTEXTMENU.Action.Attune',
      icon: item.system.attuned
        ? "<i class='fa-regular fa-sun fa-fw'></i>"
        : "<i class='fa-solid fa-sun fa-fw'></i>",
      group: 'common',
      onClick: () =>
        item.update({
          'system.attuned': !item.system.attuned,
        }),
      visible: () =>
        item.isOwner && !FoundryAdapter.isLockedInCompendium(item),
    });
  }

  if ('equipped' in item.system) {
    const isEquipped = item.system.equipped;
    options.push({
      label: isEquipped
        ? 'TIDY5E.CONTEXTMENU.Action.Unequip'
        : 'TIDY5E.CONTEXTMENU.Action.Equip',
      icon: isEquipped
        ? "<i class='fa-regular fa-hand fa-fw'></i>"
        : "<i class='fa-solid fa-hand-fist equip-icon fa-fw'></i>",
      group: 'common',
      onClick: () => item.update({ 'system.equipped': !isEquipped }),
      visible: () =>
        item.isOwner && !FoundryAdapter.isLockedInCompendium(item),
    });
  }

  if (FoundryAdapter.canPrepareSpell(item) && !item.system.linkedActivity) {
    const isPrepared =
      item.system?.prepared ===
      CONFIG.DND5E.spellPreparationStates.prepared.value;

    const newValue = ((item.system?.prepared ?? 0) + 1) % 2;
    options.push({
      label: isPrepared
        ? 'TIDY5E.CONTEXTMENU.Action.Unprepare'
        : 'TIDY5E.CONTEXTMENU.Action.Prepare',
      icon: isPrepared
        ? "<i class='fas fa-book fa-fw'></i>"
        : "<i class='fas fa-book fa-fw'></i>",
      group: 'common',
      onClick: () => item.update({ 'system.prepared': newValue }),
      visible: () =>
        item.isOwner && !FoundryAdapter.isLockedInCompendium(item),
    });
  }

  options.push({
    label: !item.isOnCooldown
      ? 'DND5E.ContextMenuActionExpendCharge'
      : 'DND5E.ContextMenuActionCharge',
    icon: !item.isOnCooldown
      ? '<i class="fa-regular fa-bolt"></i>'
      : '<i class="fa-solid fa-bolt"></i>',
    visible: () =>
      item.hasRecharge &&
      item.isOwner &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'common',
    onClick: () =>
      item.update({
        'system.uses.spent': !item.isOnCooldown ? item.system.uses.max : 0,
      }),
  });

  if (isCharacter) {
    // Add favorites to context menu
    let isFav = FoundryAdapter.isItemFavorited(item);

    options.push({
      // TODO: Could we move this to TIDY5E.COMMON.Action.AddNamed?
      label: isFav ? 'TIDY5E.ACTOR.Favorites.Action.Remove' : 'TIDY5E.ACTOR.Favorites.Action.Add',
      icon: isFav
        ? `<i class='fa-regular fa-star fa-fw'></i>`
        : `<i class='fa-solid fa-star fa-fw inactive'></i>`,
      group: 'common',
      onClick: () => {
        FoundryAdapter.toggleFavoriteItem(item);
      },
      visible: () =>
        !!itemParent?.isOwner &&
        'favorites' in itemParent.system &&
        !FoundryAdapter.isLockedInCompendium(item),
    });
  }

  options.push({
    label: item.system.properties?.has('gear')
      ? 'DND5E.Gear.Action.Remove'
      : 'DND5E.Gear.Action.Add',
    icon: '<i class="fa-solid fa-axe fa-fw"></i>',
    visible: () =>
      !!itemParent?.system.isNPC &&
      item.isOwner &&
      !compendiumLocked &&
      !!CONFIG.Item.dataModels[item.type]?.isPhysical,
    onClick: () => {
      const properties = item.system.toObject().properties;
      item.update({
        'system.properties': item.system.properties.has('gear')
          ? properties.filter((i: string) => i !== 'gear')
          : [...properties, 'gear'],
      });
    },
    group: 'common',
  });

  options.push({
    label: 'DND5E.DisplayCard',
    icon: '<i class="fas fa-message-arrow-up-right"></i>',
    group: 'common',
    visible: () => item.actor,
    onClick: () => item.displayCard(),
  });

  options.push({
    label: 'DND5E.SplitStack.Title',
    icon: 'fa-solid fa-arrows-split-up-and-left',
    visible: () =>
      !!dnd5e.applications.item.SplitStackDialog &&
      item.isOwner &&
      !compendiumLocked &&
      (item.system.quantity ?? 0) > 1,
    onClick: () => {
      if (item.system.quantity === 2) {
        item.system.split();
      } else {
        new dnd5e.applications.item.SplitStackDialog({ document: item }).render(
          { force: true },
        );
      }
    },
    group: 'action',
  });

  options.push({
    label: 'DND5E.Scroll.CreateScroll',
    icon: '<i class="fa-solid fa-scroll"></i>',
    visible: () =>
      !isInFavorites &&
      item.type === 'spell' &&
      !item.system.linkedActivity &&
      itemParent?.isOwner &&
      !FoundryAdapter.isLockedInCompendium(itemParent),
    group: 'action',
    onClick: async () => {
      const options: Record<string, unknown> = {};

      if (SettingsProvider.settings.includeFlagsInSpellScrollCreation.get()) {
        options.flags = item.flags;
      }

      const scroll = await Item.implementation.createScrollFromSpell(
        item,
        options,
      );
      if (scroll) {
        Item.implementation.create(scroll, { parent: itemParent });
      }
    },
  });

  options.push({
    label: 'DOCUMENT.Activity',
    icon: "<i class='fas fa-gear fa-fw'></i>",
    visible: () =>
      item.type === 'spell' &&
      !item.canDelete &&
      item.system.linkedActivity &&
      item.isOwner &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'common',
    onClick: () => item.sheet._renderChild(item.system.linkedActivity.sheet),
  });

  options.push({
    label: 'DND5E.Identify',
    icon: "<i class='fas fa-magnifying-glass fa-fw'></i>",
    onClick: () => item.update({ 'system.identified': true }),
    visible: () =>
      item.system.identified === false &&
      FoundryAdapter.canIdentify(item) &&
      !FoundryAdapter.isLockedInCompendium(item),
  });

  options.push({
    label: 'DND5E.ContextMenuActionDuplicate',
    icon: "<i class='fas fa-clone fa-fw'></i>",
    visible: () =>
      !isInFavorites &&
      item.canDuplicate &&
      item.isOwner &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'common',
    onClick: () =>
      item.clone(
        {
          name: FoundryAdapter.localize('DOCUMENT.CopyOf', {
            name: item.name,
          }),
        },
        { save: true },
      ),
  });

  // Customize - These are things Tidy provides above and beyond the system for greater customization of the sheet.

  const inclusionMode: ActionItemInclusionMode =
    itemParent?.sheet.getSheetTabInclusionMode?.();

  if (item.type === CONSTANTS.ITEM_TYPE_SPELL) {
    options.push({
      label: "DND5E.CONCENTRATION.Action.Break.Full",
      icon: '<dnd5e-icon src="systems/dnd5e/icons/svg/break-concentration.svg"></dnd5e-icon>',
      group: "state",
      visible: () => item.actor?.concentration?.items.has(item),
      onClick: () => item.actor?.endConcentration(item)
    });
  }

  const inSheetTab = isItemInActionList(item, inclusionMode);
  options.push({
    label: inSheetTab
      ? 'TIDY5E.CONTEXTMENU.Action.RemoveFromSheetTab'
      : 'TIDY5E.CONTEXTMENU.Action.AddToSheetTab',
    icon: inSheetTab
      ? '<i class="fa-regular fa-bookmark"></i>'
      : '<i class="fa-solid fa-bookmark"></i>',
    visible: () =>
      item.type !== CONSTANTS.ITEM_TYPE_FACILITY &&
      itemParentIsActor &&
      !!itemParent?.isOwner &&
      isCharacter,
    group: 'customize',
    onClick: () => {
      TidyFlags.actionFilterOverride.set(item, !isItemInActionList(item));
    },
  });

  if (itemParent) {
    const inspirationSourceItem = itemParent.items.get(
      TidyFlags.inspirationSource.get(itemParent),
    );

    const itemInspirationSourceAvailable =
      !ActorInspirationRuntime.bankedInspirationConfig?.change &&
      !ActorInspirationRuntime.bankedInspirationConfig?.getData;

    const bankedInspirationIsEnabled =
      SettingsProvider.settings.enableBankedInspiration.get() &&
      (!SettingsProvider.settings.bankedInspirationGmOnly.get() ||
        FoundryAdapter.userIsGm());

    options.push({
      label: 'TIDY5E.CONTEXTMENU.Action.SetAsInspirationSource',
      icon: '<i class="fa-solid fa-sparkles"></i>',
      visible: () =>
        bankedInspirationIsEnabled &&
        item.isOwner &&
        itemInspirationSourceAvailable &&
        item.type === CONSTANTS.ITEM_TYPE_FEAT &&
        item.system.uses?.max > 0 &&
        inspirationSourceItem?.id !== item.id,
      group: 'customize',
      onClick: () => TidyFlags.inspirationSource.set(itemParent, item.id),
    });

    options.push({
      label: 'TIDY5E.CONTEXTMENU.Action.RemoveAsInspirationSource',
      icon: '<i class="fa-regular fa-sparkles"></i>',
      visible: () =>
        bankedInspirationIsEnabled &&
        item.isOwner &&
        itemInspirationSourceAvailable &&
        inspirationSourceItem?.id === item.id,
      group: 'customize',
      onClick: () => TidyFlags.inspirationSource.unset(itemParent),
    });
  }

  options.push({
    label: 'TIDY5E.SECTION.Selector.Choose',
    icon: '<i class="fa fa-diagram-cells"></i>',
    visible: () =>
      item.isOwner &&
      SheetSections.itemSupportsCustomSections(item.type) &&
      (app.currentTabId !== CONSTANTS.TAB_ACTOR_ACTIONS ||
        !showActionSectionConfig) &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'customize',
    onClick: () =>
      app._renderChild(
        new SectionSelectorApplication({
          flag: TidyFlags.section.prop,
          sectionType: FoundryAdapter.localize('TIDY5E.SECTION.Title.one'),
          callingDocument: itemParent ?? item,
          document: item,
        }),
      ),
  });

  let actionSectionContextName = itemParent?.system.isCharacter
    ? FoundryAdapter.localize(
        'TIDY5E.SECTION.Selector.ChooseForTab',
        { tabName: FoundryAdapter.localize('DOCUMENT.Sheet') },
      )
    : itemParent?.system.isNPC
      ? FoundryAdapter.localize(
          'TIDY5E.SECTION.Selector.ChooseForTab',
          { tabName: FoundryAdapter.localize('TIDY5E.TAB.Name.Statblock') },
        )
      : 'TIDY5E.SECTION.Selector.ChooseAction';

  let actionSectionConfigTitle = itemParent?.system.isCharacter
    ? FoundryAdapter.localize('DOCUMENT.Sheet')
    : itemParent?.system.isNPC
      ? FoundryAdapter.localize('TIDY5E.TAB.Name.Statblock')
      : FoundryAdapter.localize('TIDY5E.SECTION.Action.Title');

  options.push({
    label: actionSectionContextName,
    icon: '<i class="fas fa-diagram-cells"></i>',
    visible: () =>
      showActionSectionConfig &&
      item.isOwner &&
      SheetSections.itemSupportsCustomSections(item.type) &&
      app.currentTabId === CONSTANTS.TAB_ACTOR_ACTIONS &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'customize',
    onClick: () =>
      app._renderChild(
        new SectionSelectorApplication({
          flag: TidyFlags.actionSection.prop,
          sectionType: actionSectionConfigTitle,
          callingDocument: itemParent ?? item,
          document: item,
        }),
      ),
  });

  options.push({
    label: 'TIDY5E.CONTEXTMENU.Action.Pin',
    icon: `<i class="fa-solid fa-thumbtack"></i>`,
    onClick: () => {
      if (tabId) {
        SheetPinsProvider.pin(item, tabId, 'item');
      }
    },
    visible: () =>
      item.isOwner &&
      item.actor &&
      !FoundryAdapter.isLockedInCompendium(item) &&
      SheetPinsProvider.isPinnable(item, 'item') &&
      tabId &&
      !SheetPinsProvider.isPinned(item, tabId),
    group: 'customize',
  });

  options.push({
    label: 'TIDY5E.CONTEXTMENU.Action.Unpin',
    icon: `<i class="fa-regular fa-thumbtack"></i>`,
    onClick: () => {
      if (tabId) {
        SheetPinsProvider.unpin(item, tabId);
      }
    },
    visible: () =>
      item.isOwner &&
      item.actor &&
      !FoundryAdapter.isLockedInCompendium(item) &&
      SheetPinsProvider.isPinnable(item, 'item') &&
      tabId &&
      SheetPinsProvider.isPinned(item, tabId),
    group: 'customize',
  });

  const aggregatePinTab = app.aggregatePinTab as AggregatePinTabInfo | null;

  if (aggregatePinTab)
    options.push({
      label: FoundryAdapter.localize(
        'TIDY5E.CONTEXTMENU.Action.PinToTab',
        { tabName: FoundryAdapter.localize(aggregatePinTab.tabName) },
      ),
      icon: `<i class="fa-solid fa-thumbtack"></i>`,
      onClick: () => {
        SheetPinsProvider.pin(item, aggregatePinTab.tabId, 'item');
      },
      visible: () =>
        tabId !== aggregatePinTab.tabId &&
        item.isOwner &&
        item.actor &&
        !FoundryAdapter.isLockedInCompendium(item) &&
        SheetPinsProvider.isPinnable(item, 'item') &&
        !SheetPinsProvider.isPinned(item, aggregatePinTab.tabId),
      group: 'customize',
    });

  const isSheetPin = !!element.closest('[data-pin-id]');

  if (isSheetPin && item.system.activities) {
    options.push({
      label: 'TIDY5E.CONTEXTMENU.Action.ShowLimitedUses',
      icon: '<i class="fa-solid fa-fw"></i>',
      onClick: () => {
        if (tabId) {
          SheetPinsProvider.setItemResourceType(item, tabId, 'limited-uses');
        }
      },
      visible: () =>
        item.isOwner &&
        !FoundryAdapter.isLockedInCompendium(item) &&
        !isNil(item.system.quantity) &&
        tabId &&
        SheetPinsProvider.getResourceType(item, tabId) !== 'limited-uses',
      group: 'customize',
    });
    options.push({
      label: 'TIDY5E.CONTEXTMENU.Action.ShowQuantity',
      icon: '<i class="fa-solid fa-fw"></i>',
      onClick: () => {
        if (tabId) {
          SheetPinsProvider.setItemResourceType(item, tabId, 'quantity');
        }
      },
      visible: () =>
        item.isOwner &&
        !FoundryAdapter.isLockedInCompendium(item) &&
        !isNil(item.system.quantity) &&
        tabId &&
        SheetPinsProvider.getResourceType(item, tabId) !== 'quantity',
      group: 'customize',
    });
  }

  // Be Careful - These are the no-going-back changes

  options.push({
    label: 'TIDY5E.CONTEXTMENU.Action.Delete',
    icon: "<i class='fas fa-trash fa-fw' style='color: var(--t5e-warning-accent-color);'></i>",
    visible: () =>
      !isInFavorites &&
      item.canDelete &&
      item.isOwner &&
      !FoundryAdapter.isLockedInCompendium(item),
    group: 'be-careful',
    onClick: () => item.deleteDialog({ sheet: app }),
  });

  return options;
}
