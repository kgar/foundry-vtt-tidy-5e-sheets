import type { Tidy5eSheetsApi } from 'src/api/Tidy5eSheetsApi';
import type { ModuleIntegrationBase } from 'src/integration/integration-classes';

export class DndWorldWarcraftModuleIntegration implements ModuleIntegrationBase {
  get moduleId(): string {
    return 'dnd-world-warcraft';
  }

  init(api: Tidy5eSheetsApi): void {
    const warcraftApi = game.modules.get(this.moduleId)?.api;

    if (!api) {
      return;
    }

    api.registerBlock({
      target: {
        documentNames: ['Actor'],
        documentTypes: ['character'],
        tabIds: ['inventory'],
      },
      definition: {
        type: 'table',
        columns: [
          // TODO: create a primary name column for reuse in integrations
          {
            id: 'primary-name',
            primary: true,
            props: (params) => ({
              name: params.entry.recipe.name,
              image: params.entry.recipe.img,
            }),
            order: 10,
            priority: 10,
          },
          {
            id: 'progress',
            primary: true,
            props: (params) => ({
              value: params.entry.progress.value,
              max: params.entry.progress.max,
              unit: 'DND5E.TimeDay',
            }),
            order: 10,
            priority: 10,
          },
        ],
        id: 'dnd-world-warcraft--inventory-crafting-table',
        rows: (params) => {
          return warcraftApi.crafting.getCraftingTasks(params.document);
        },
        rowActions: {
          advanceCrafting: {
            icon: 'fa-solid fa-hammer',
            onClick: (params) => {
              warcraftApi.advanceCrafting(params.document, params.entry.index);
            },
            condition: (params) => params.editable,
            tooltip: 'WOW.Crafting.Action.Advance',
          },
          cancelCrafting: {
            icon: 'fa-solid fa-trash',
            onClick: (params) => {
              warcraftApi.cancelCrafting(params.document, params.entry.index);
            },
            condition: (params) => params.editable,
            tooltip: 'WOW.Crafting.Action.Delete',
          },
        },
        sectionClass: ['dnd-world-warcraft', 'inventory-crafting-table'],
      },
    });

    api.registerTabFooterAction({
      target: {
        documentNames: ['Actor'],
        documentTypes: ['character'],
        tabIds: ['inventory'],
      },
      definition: {
        icon: 'fa-solid fa-hammer',
        id: 'dnd-world-warcraft--wow-crafting-button',
        onClick: (params) => {
          warcraftApi.crafting.openCrafting(params.document);
        },
        condition: (params) => params.editable,
        tooltip: 'WOW.Crafting.Action.Craft',
      },
    });
  }
}
