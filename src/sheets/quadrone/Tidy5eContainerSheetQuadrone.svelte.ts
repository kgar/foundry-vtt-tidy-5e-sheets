import { ItemContext } from 'src/features/item/ItemContext';
import { mount } from 'svelte';
import { CONSTANTS } from 'src/constants';
import ContainerSheet from './container/ContainerSheet.svelte';
import type {
  ApplicationClosingOptions,
  ApplicationRenderOptions,
  DocumentSheetApplicationConfiguration,
} from 'src/types/application.types';
import { getSvelteApplicationMixin } from 'src/mixins/SvelteApplicationMixin.svelte';
import type {
  ContainerSheetQuadroneContext,
  CurrencyContext,
  Item5e,
  ItemChatData,
  ItemDescription,
  ItemToggle,
} from 'src/types/item.types';
import { InlineToggleService } from 'src/features/expand-collapse/InlineToggleService.svelte';
import { ItemFilterService } from 'src/features/filtering/ItemFilterService.svelte';
import type {
  LocationToSearchTextMap,
  ExpandedItemIdToLocationsMap,
  ExpandedItemData,
  Tab,
  SheetTabCacheable,
  TidyItemSectionBase,
} from 'src/types/types';
import { initTidy5eContextMenu } from 'src/context-menu/tidy5e-context-menu';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import { ItemSheetQuadroneRuntime } from 'src/runtime/item/ItemSheetQuadroneRuntime.svelte';
import { Container } from 'src/features/containers/Container';
import { ItemFilterRuntime } from 'src/runtime/item/ItemFilterRuntime.svelte';
import { TidyHooks } from 'src/foundry/TidyHooks';
import { settings } from 'src/settings/settings.svelte';
import ItemHeaderStart from './item/parts/ItemHeaderStart.svelte';
import { ExpansionTracker } from 'src/features/expand-collapse/ExpansionTracker.svelte';
import UserPreferencesService from 'src/features/user-preferences/UserPreferencesService';
import {
  getTidyExtensibleDocumentSheetMixin,
  type TidyDocumentSheetRenderOptions,
} from 'src/mixins/TidyDocumentSheetMixin.svelte';
import type { DropEffectValue } from 'src/mixins/DragAndDropBaseMixin';
import { Inventory } from 'src/features/sections/Inventory';
import { ItemCompendiumBrowse } from 'src/features/compendium/ItemCompendiumBrowse';
import { isNil } from 'src/utils/data';
import { TidyFlags } from 'src/foundry/TidyFlags';
import SectionActions from 'src/features/sections/SectionActions';
import { SheetSections } from 'src/features/sections/SheetSections';
import { Rarity } from 'src/features/rarity/Rarity';
import type { EnrichmentOptions } from 'src/foundry/foundry.types';
import { Description } from 'src/features/description/Description';

export class Tidy5eContainerSheetQuadrone
  extends getTidyExtensibleDocumentSheetMixin<
    DocumentSheetApplicationConfiguration | undefined,
    ContainerSheetQuadroneContext
  >(
    CONSTANTS.SHEET_TYPE_CONTAINER,
    getSvelteApplicationMixin<
      DocumentSheetApplicationConfiguration | undefined,
      ContainerSheetQuadroneContext
    >(foundry.applications.sheets.ItemSheetV2),
  )
  implements SheetTabCacheable
{
  searchFilters: LocationToSearchTextMap = new Map<string, string>();
  expandedItems: ExpandedItemIdToLocationsMap = new Map<string, Set<string>>();
  expandedItemData: ExpandedItemData = new Map<string, ItemChatData>();
  inlineToggleService = new InlineToggleService();
  itemFilterService: ItemFilterService;
  sectionExpansionTracker: ExpansionTracker;

  constructor(options?: DocumentSheetApplicationConfiguration | undefined) {
    super(options);

    this.itemFilterService = new ItemFilterService(
      {},
      this.item,
      ItemFilterRuntime.getDocumentFiltersQuadrone,
    );

    this.currentTabId = CONSTANTS.TAB_CONTAINER_CONTENTS;

    this.sectionExpansionTracker = new ExpansionTracker(
      true,
      this.document,
      CONSTANTS.LOCATION_SECTION,
    );
  }

  static DEFAULT_OPTIONS: Partial<
    DocumentSheetApplicationConfiguration & {
      dragDrop: Partial<DragDropConfiguration>[];
    }
  > = {
    classes: [
      CONSTANTS.MODULE_ID,
      'sheet',
      'item',
      CONSTANTS.ITEM_TYPE_CONTAINER,
      'quadrone',
    ],
    tag: 'form',
    window: {
      frame: true,
      positioned: true,
      resizable: true,
      controls: [
        {
          icon: 'fa-solid fa-swatchbook',
          label: 'TIDY5E.SETTINGS.Sheet.Title',
          action: 'sheetSettings',
          ownership: 'OWNER',
          visible: function (this: Tidy5eContainerSheetQuadrone) {
            return this.isEditable;
          },
        },
      ],
    },
    position: {
      width: 620,
      height: 580,
    },
    actions: {
      showConfiguration: Tidy5eContainerSheetQuadrone.#showConfiguration,
      showIcon: Tidy5eContainerSheetQuadrone.#showIcon,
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

  _createComponent(node: HTMLElement): Record<string, any> {
    const context = new Map<any, any>([
      [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
      [
        CONSTANTS.SVELTE_CONTEXT.INLINE_TOGGLE_SERVICE,
        this.inlineToggleService,
      ],
      [CONSTANTS.SVELTE_CONTEXT.ITEM_FILTER_SERVICE, this.itemFilterService],
      [
        CONSTANTS.SVELTE_CONTEXT.ON_FILTER,
        this.itemFilterService.onFilter.bind(this.itemFilterService),
      ],
      [
        CONSTANTS.SVELTE_CONTEXT.ON_FILTER_CLEAR_ALL,
        this.itemFilterService.onFilterClearAll.bind(this.itemFilterService),
      ],
      [CONSTANTS.SVELTE_CONTEXT.SEARCH_FILTERS, new Map(this.searchFilters)],
      [
        CONSTANTS.SVELTE_CONTEXT.SECTION_EXPANSION_TRACKER,
        this.sectionExpansionTracker,
      ],
      [CONSTANTS.SVELTE_CONTEXT.ON_TAB_SELECTED, this.onTabSelected.bind(this)],
      [CONSTANTS.SVELTE_CONTEXT.EXPANDED_ITEM_DATA, this.expandedItemData],
      [CONSTANTS.SVELTE_CONTEXT.ON_ITEM_TOGGLED, this.onItemToggled.bind(this)],
      [CONSTANTS.SVELTE_CONTEXT.EXPANDED_ITEMS, this.expandedItems],
    ]);

    const component = mount(ContainerSheet, {
      target: node,
      context: context,
    });

    initTidy5eContextMenu(this, this.element);

    return component;
  }

  _createAdditionalComponents(node: HTMLElement) {
    const windowHeader = this.element.querySelector('.window-header');

    const headerStart = mount(ItemHeaderStart, {
      target: windowHeader,
      anchor: windowHeader.querySelector('.window-title'),
      context: new Map<string, any>([
        [CONSTANTS.SVELTE_CONTEXT.CONTEXT, this._context],
      ]),
    });

    return [headerStart];
  }

  async _prepareContext(
    options: ApplicationRenderOptions,
  ): Promise<ContainerSheetQuadroneContext> {
    if (options?.tidy?.soft && this._context?.data) {
      return this._context.data;
    }

    this.itemFilterService.refreshFilters();

    const documentSheetContext = await super._prepareContext(options);

    documentSheetContext.fields = this.item.system.schema.fields;

    const rollData = this.item.getRollData();

    const enrichmentOptions: EnrichmentOptions = {
      secrets: this.item.isOwner,
      relativeTo: this.item,
      rollData: rollData,
    };

    const concealmentData = {
      notice: 'DND5E.Unidentified.Notice',
      description: this.item.system.unidentified?.description,
      path: 'system.unidentified.description',
      editable: this.document.isOwner,
    };

    TidyHooks.tidy5eSheetsContentsConcealedConfig(
      this.document,
      concealmentData,
    );

    const enriched = {
      description: await foundry.applications.ux.TextEditor.enrichHTML(
        this.item.system.description.value,
        enrichmentOptions,
      ),
      unidentified: await foundry.applications.ux.TextEditor.enrichHTML(
        concealmentData.description,
        enrichmentOptions,
      ),
      chat: await foundry.applications.ux.TextEditor.enrichHTML(
        this.item.system.description.chat,
        enrichmentOptions,
      ),
    };

    const isIdentifiable = 'identified' in this.document.system;
    const showOnlyUnidentified =
      Container.getContentsVisibility(this.document, {
        unlocked: documentSheetContext.unlocked,
      }) !== 'visible';

    documentSheetContext.source = this.document.toObject().system;

    let itemDescriptions: ItemDescription[] = [];

    if (!showOnlyUnidentified) {
      itemDescriptions.push({
        enriched: enriched.description,
        content: documentSheetContext.source.description.value,
        field: 'system.description.value',
        label: FoundryAdapter.localize('DND5E.Description'),
        editable: this.document.isOwner,
      });
    }

    if (isIdentifiable) {
      itemDescriptions.push({
        enriched: enriched.unidentified,
        content: concealmentData.description,
        field: concealmentData.path,
        label: FoundryAdapter.localize('DND5E.DescriptionUnidentified'),
        editable: concealmentData.editable,
      });
    }

    if (!showOnlyUnidentified) {
      itemDescriptions.push({
        enriched: enriched.chat,
        content: documentSheetContext.source.description.chat,
        field: 'system.description.chat',
        label: FoundryAdapter.localize('DND5E.DescriptionChat'),
        editable: this.document.isOwner,
      });
    }

    const customDescriptions = Description.getCustomItemDescriptions(
      this.document,
      enrichmentOptions,
    );

    for await (const description of customDescriptions) {
      itemDescriptions.push(description);
    }

    if (!this.item.isOwner) {
      itemDescriptions = itemDescriptions.slice(0, 1);
    }

    const customToggles =
      Object.values(CONFIG.TIDY5E.item.toggles[this.document.type] ?? {}) ?? [];

    const itemToggles: ItemToggle[] = [];

    for (const toggle of customToggles) {
      const visible = toggle.visible?.(this.document) ?? true;

      if (!visible) {
        continue;
      }

      itemToggles.push({
        label: toggle.label,
        field: toggle.field,
        icon: toggle.icon,
        editable: toggle.editable?.(this.document) ?? true,
      });
    }

    const currencies: CurrencyContext[] = [];

    Object.keys(CONFIG.DND5E.currencies).forEach((key) =>
      currencies.push({
        key: key,
        value: this.item.system.currency[key] as number,
        abbr:
          CONFIG.DND5E.currencies[key as keyof typeof CONFIG.DND5E.currencies]
            ?.abbreviation ?? key,
      }),
    );

    const capacityContext = await Container.computeCapacity(this.item);

    const owner = this.item.isOwner;

    const context: ContainerSheetQuadroneContext = {
      actionSectionEnabled: SheetSections.showActionSectionConfig(
        this.document.parent,
      ),
      antimagic: ItemContext.isSuppressedByAntimagic(this.item),
      canIdentify: FoundryAdapter.canIdentify(this.document),
      capacity: capacityContext,
      contentsConcealedNotice: concealmentData.notice,
      contentsVisibility: Container.getContentsVisibility(this.document, {
        unlocked: documentSheetContext.unlocked,
      }),
      concealDetails:
        !game.user.isGM && this.document.system.identified === false,
      containerContents: await Container.getContainerContents(this, this.item, {
        unlocked: documentSheetContext.unlocked,
        owner,
        editable: documentSheetContext.editable,
      }),
      customContent: [],
      currencies,
      currentTabId: this.currentTabId,
      enriched: enriched,
      filterData: this.itemFilterService.getFilterData(),
      filterPins: ItemFilterRuntime.defaultFilterPinsQuadrone[this.item.type],
      identifiedName: FoundryAdapter.getIdentifiedName(this.item),
      isContainer: true,
      isIdentifiable: isIdentifiable,
      isIdentified: this.document.system.identified !== false,
      isPhysical: this.document.system.isPhysical,
      item: this.item,
      itemContext: await Container.getContainerItemContext(this, this.item, {
        unlocked: documentSheetContext.unlocked,
        owner,
        editable: documentSheetContext.editable,
      }),
      itemDescriptions: itemDescriptions,
      items: Array.from(await this.item.system.contents),
      itemType: game.i18n.localize(CONFIG.Item.typeLabels[this.item.type]),
      labels: this.document.labels,
      modernRules: FoundryAdapter.checkIfModernRules(this.item),
      name: {
        value: this.item.name,
        editable: this.item._source.name,
        field: this.item.schema.getField('name'),
      },
      owner: owner,
      properties: {
        active: [],
        object: {},
        options: [],
      },
      rarities: Rarity.getRarityContext(documentSheetContext.source),
      references: {
        // TODO: Gather references for container elements.
      },
      rollData: rollData,
      system: this.document.system,
      tabs: [],
      toggles: itemToggles,
      userPreferences: UserPreferencesService.get(),
      ...documentSheetContext,

      sheet: this,
    };

    // TODO: Could header action prep be organized better?
    context.containerContents.contents.forEach(
      (section: TidyItemSectionBase) => {
        section.sectionActions =
          SectionActions.getContainerContentsItemHeaderActions(
            this.document,
            this.document.isOwner,
            context.unlocked,
            section,
          );
      },
    );

    // Properties
    context.properties = {
      active: [],
      object: Object.fromEntries(
        (this.document.system.properties ?? []).map((p: string) => [p, true]),
      ),
      options: (this.document.system.validProperties ?? [])
        .reduce(
          (
            arr: ContainerSheetQuadroneContext['properties']['options'],
            k: any,
          ) => {
            // @ts-ignore
            const { label } = CONFIG.DND5E.itemProperties[k];
            arr.push({
              label,
              value: k,
              selected: this.item._source.system.properties?.includes(k),
            });
            return arr;
          },
          [],
        )
        .sort(
          (
            a: ContainerSheetQuadroneContext['properties']['options'][0],
            b: ContainerSheetQuadroneContext['properties']['options'][0],
          ) => a.label.localeCompare(b.label, game.i18n.lang),
        ),
    };

    // Tabs
    context.customContent = await ItemSheetQuadroneRuntime.getContent(context);

    context.tabs = await ItemSheetQuadroneRuntime.getTabs(context);

    await this.setExpandedItemData();

    TidyHooks.tidy5eSheetsPreConfigureSections(this, this.element, context);

    TidyHooks.tidy5eSheetsPrepareSheetContext(this.document, this, context);

    return context;
  }

  private async setExpandedItemData() {
    this.expandedItemData.clear();
    for (const [id, locations] of this.expandedItems) {
      if (locations.size === 0) {
        continue;
      }
      const item = this.item.system.contents.get(id);
      if (item) {
        this.expandedItemData.set(
          id,
          await item.getChatData({ secrets: this.item.isOwner }),
        );
      }
    }
  }

  /* -------------------------------------------- */
  /*  Rendering Life-Cycle Methods                */
  /* -------------------------------------------- */
  async _renderHTML(
    context: ContainerSheetQuadroneContext,
    options: ApplicationRenderOptions,
  ) {
    game.user.apps[this.id] = this;

    return await super._renderHTML(context, options);
  }

  async close(options: ApplicationClosingOptions = {}) {
    delete game.user.apps[this.id];

    return await super.close(options);
  }

  async _onRender(
    context: ContainerSheetQuadroneContext,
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
    const uuid = element.dataset.referenceTooltip ?? this.document.uuid;
    element.dataset.tooltip = `
            <section class="loading" data-uuid="${uuid}"><i class="fas fa-spinner fa-spin-pulse"></i></section>
          `;
    if (element.dataset.attribution)
      element.dataset.tooltipClass = 'property-attribution';
  }

  /* -------------------------------------------- */
  /*  Sheet Actions                               */
  /* -------------------------------------------- */

  static async #showConfiguration(
    this: Tidy5eContainerSheetQuadrone,
    event: Event,
    target: HTMLElement,
  ) {
    switch (target.dataset.config) {
      case 'source':
        return FoundryAdapter.renderSourceConfig(this.item, 'system.source');
    }
  }

  /* -------------------------------------------- */

  // TODO: Item and Container Sheets duplicate this functionality; consolidate somewhere
  static async #showIcon(this: Tidy5eContainerSheetQuadrone) {
    const title =
      this.item.system.identified === false
        ? this.item.system.unidentified.name
        : this.item.name;
    this._renderChild(
      new foundry.applications.apps.ImagePopout({
        src: this.item.img,
        uuid: this.item.uuid,
        window: { title },
      }),
    );
  }

  /* -------------------------------------------- */
  /*  Drag and Drop                               */
  /* -------------------------------------------- */

  #dropBehavior: DropEffectValue | null = null;

  /** @inheritDoc */
  async _onDragStart(
    event: DragEvent & { target: HTMLElement; currentTarget: HTMLElement },
  ) {
    const el = event.currentTarget;

    if (event.target.classList.contains('content-link')) {
      return;
    }

    // Items - Tidy tables
    if (el.matches('[data-item-id] > [data-tidy-table-row]')) {
      const { itemId } =
        event.currentTarget.closest<HTMLElement>('[data-item-id]')?.dataset ??
        {};

      const item = await this.item.system.getContainedItem(itemId);

      TidyHooks.tidy5eSheetsItemHoverOff(event, item);

      if (item) {
        event.dataTransfer?.setData(
          'text/plain',
          JSON.stringify(item.toDragData()),
        );
      }

      return;
    }
  }

  /** @inheritDoc */
  async _onDrop(
    event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
    currentDragData: Record<string, any> | undefined,
  ): Promise<unknown> {
    this.#dropBehavior = this._dropBehavior(event);

    try {
      const data =
        currentDragData ??
        foundry.applications.ux.TextEditor.getDragEventData(event);
      if (!['Item', 'Folder'].includes(data.type)) {
        return await super._onDrop(event, data ?? currentDragData);
      }

      if (TidyHooks.dnd5eDropItemSheetData(this.item, this, data) === false) {
        return;
      }

      // TODO: kgar, There's no drop target for an unidentified container right now.
      // Confirm with system prompt before adding to an unidentified container.
      if (!(await Container.canDropContents(this.item))) {
        return;
      }

      const documentClass = foundry.utils.getDocumentClass(data.type);

      const document = await documentClass.fromDropData(data);

      if (data.type === 'Folder') {
        return await this._onDropFolder(event, document);
      }

      return await this._onDropItem(event, document);
    } finally {
      this.#dropBehavior = null;
    }
  }

  /* -------------------------------------------- */

  async _onDropFolder(
    event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
    document: any,
  ): Promise<Item5e[]> {
    if (!this.item.isOwner || document.type !== 'Item') {
      return [];
    }

    let recursiveWarning = false;
    const parentContainers = await this.item.system.allContainers();
    const containers = new Set();

    let items = await Promise.all(
      document.contents.map(async (item: any) => {
        if (!(item instanceof Item)) item = await fromUuid(item.uuid);
        if (item.system.container === this.item.id) return;
        if (this.item.uuid === item.uuid || parentContainers.includes(item)) {
          recursiveWarning = true;
          return;
        }
        if (item.type === 'container') containers.add(item.id);
        return item;
      }),
    );
    items = items.filter((i) => i && !containers.has(i.system.container));

    // Display recursive warning, but continue with any remaining items
    if (recursiveWarning)
      ui.notifications.warn('DND5E.ContainerRecursiveError', {
        localize: true,
      });
    if (!items.length) return [];

    // Create any remaining items
    const toCreate = await dnd5e.documents.Item5e.createWithContents(items, {
      container: this.item,
      transformAll: (itemData: any) => {
        const options: Record<string, unknown> = {};

        if (settings.value.includeFlagsInSpellScrollCreation) {
          options.flags = itemData.flags;
        }

        return itemData.type === 'spell'
          ? Item.implementation.createScrollFromSpell(itemData, options)
          : itemData;
      },
    });
    if (this.item.folder)
      toCreate.forEach((d: any) => (d.folder = this.item.folder.id));
    return dnd5e.documents.Item5e.createDocuments(toCreate, {
      pack: this.item.pack,
      parent: this.item.parent,
      keepId: true,
    });
  }

  /* -------------------------------------------- */

  async _onDropItem(
    event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
    document: Item5e,
  ): Promise<Item5e[] | boolean | void> {
    if (!this.item.isOwner || !document) {
      return false;
    }

    const behavior = this.#dropBehavior ?? 'none';

    if (behavior === 'none') {
      return false;
    }

    // If item already exists in this container, just adjust its sorting
    if (behavior === 'move' && document.system.container === this.item.id) {
      return this._onSortItem(event, document);
    }

    // Prevent dropping containers within themselves
    const parentContainers = await this.item.system.allContainers();
    if (
      this.item.uuid === document.uuid ||
      parentContainers.includes(document)
    ) {
      ui.notifications.error('DND5E.ContainerRecursiveError', {
        localize: true,
      });
      return;
    }

    // If item already exists in same DocumentCollection, just adjust its container property
    if (
      behavior === 'move' &&
      document.actor === this.item.actor &&
      document.pack === this.item.pack
    ) {
      return document.update({
        folder: this.item.folder,
        'system.container': this.item.id,
      });
    }

    // Transform physical item from NPCs to its gear version
    let gear = document;
    if (
      this.item.actor &&
      document.actor?.system.isNPC &&
      document.actor !== this.item.actor &&
      document.system.asGear
    ) {
      gear = await document.system.asGear();
    }

    // Otherwise, create a new item & contents in this context
    const created = await this._createContents(gear, event);

    if (behavior === 'move') {
      document.delete({ deleteContents: true });
    }

    return created;
  }

  /** Create an item and its contents inside this container. */
  async _createContents(document: Item5e, event: Event) {
    const toCreate = await dnd5e.documents.Item5e.createWithContents(
      [document],
      {
        container: this.item,
        transformAll: (itemData: any, options: any) =>
          this._onDropSingleItem(itemData, { ...options, event }),
      },
    );
    if (this.item.folder) {
      toCreate.forEach((d: any) => (d.folder = this.item.folder.id));
    }

    return dnd5e.documents.Item5e.createDocuments(toCreate, {
      pack: this.item.pack,
      parent: this.item.actor,
      keepId: true,
    });
  }

  async _browseAddDocument(args: { event: Event; tabId: string }) {
    if (!this.isEditable) {
      return;
    }

    const result = await ItemCompendiumBrowse.selectOne(
      this._getBrowseAddDocumentItemTypes(args.tabId),
      this._detachOptions(),
    );

    const item = result ? await fromUuid(result) : null;

    if (item) {
      return this._createContents(item, args.event);
    }
  }

  /**
   * Process a single item when dropping into the container.
   * @param {object} itemData           The item data to create.
   * @param {object} options
   * @param {string} options.container  ID of the container to create the items.
   * @param {number} options.depth      Current depth of the item being created.
   * @param {DragEvent} options.event   The concluding DragEvent which provided the drop data.
   * @returns {Promise<object|false>}   The item data to create after processing, or false if the item should not be
   *                                    created or creation has been otherwise handled.
   * @protected
   */
  async _onDropSingleItem(itemData: any, { container, depth, event }: any): Promise<object | false> {
    if (itemData.type === CONSTANTS.ITEM_TYPE_SPELL) {
      if (settings.value.includeFlagsInSpellScrollCreation) {
        itemData.flags = itemData.flags;
      }

      const scroll = await Item.implementation.createScrollFromSpell(itemData);

      return scroll?.toObject?.() ?? false;
    }

    if (this.item.actor && container === this.item.id) {
      const result = await FoundryAdapter.onDropStackConsumablesForActor(
        this.item.actor,
        itemData,
        { container },
      );
      if (result) return false;
    }

    return itemData;
  }

  /* -------------------------------------------- */

  /**
   * Handle a drop event for an existing contained Item to sort it relative to its siblings.
   */
  async _onSortItem(
    event: DragEvent & { currentTarget: HTMLElement; target: HTMLElement },
    item: Item5e,
  ) {
    const eventTarget = event.target;

    const dropTarget = eventTarget.closest<HTMLElement>('[data-item-id]');

    if (!dropTarget) return;

    const contents = await this.item.system.contents;
    const target = contents.get(dropTarget.dataset.itemId);

    // Don't sort on yourself
    if (item.id === target.id) return;

    // Identify sibling items based on adjacent HTML elements
    const siblings = [];
    for (const el of Array.from(dropTarget.parentElement!.children)) {
      if (el instanceof HTMLElement) {
        const siblingId = el.dataset.itemId;
        if (siblingId && siblingId !== item.id)
          siblings.push(contents.get(siblingId));
      }
    }

    const sectionUpdate = FoundryAdapter.getSectionUpdateForDropTarget(
      eventTarget,
      item,
    );

    // Perform the sort
    const sortUpdates = foundry.utils.performIntegerSort(item, {
      target,
      siblings,
    });
    const updateData = sortUpdates.map((u: any) => {
      const update = u.update;
      update._id = u.target.id;
      if (update._id === item.id) {
        foundry.utils.mergeObject(update, sectionUpdate);
      }
      return update;
    });

    // Perform the update
    Item.updateDocuments(updateData, {
      pack: this.item.pack,
      parent: this.item.actor,
    });
  }

  async _addDocument(args: {
    tabId: string;
    customSection?: string;
    creationItemTypes?: string[];
    data?: Record<string, any>;
  }) {
    let { type: datasetType, ...restDataset } = args.data ?? {};

    let customSection = restDataset[TidyFlags.section.prop];

    if (args.tabId === CONSTANTS.TAB_CONTAINER_CONTENTS) {
      return !isNil(datasetType, '') && isNil(customSection, '')
        ? await Container.createInventoryItem(this.item, datasetType)
        : await Container.promptCreateInventoryItem(this.item, customSection);
    }
  }

  /* -------------------------------------------- */

  /**
   * Determine the types of items that can be added depending on the current tab.
   * @param {string} tab  Currently viewed tab.
   * @returns {string[]}  Types of items to allow to create.
   */
  _addDocumentItemTypes(tab: string): string[] {
    switch (tab) {
      case CONSTANTS.TAB_CONTAINER_CONTENTS:
        return Inventory.getInventoryTypes();
      default:
        return [];
    }
  }

  _renderChild(app: any, options = {}) {
    if (this.parent) {
      return this.parent.renderChild(app, options);
    }

    if (this.window?.windowId) {
      return app.render({
        force: true,
        window: { detached: true, windowId: this.window.windowId },
        ...options,
      });
    }

    return app.render({ force: true, ...options });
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
