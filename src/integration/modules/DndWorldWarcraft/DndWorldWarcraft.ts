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
              name: params.entry.name,
              image: params.entry.img,
            }),
            order: 10,
            priority: 10,
          },
          // TODO: create progress column that supports value/max
          {
            id: 'progress',
            primary: true,
            props: (params) => ({
              value: params.entry.value,
              max: params.entry.max,
            }),
            order: 10,
            priority: 10,
          },
        ],
        id: 'tidy5e-sheet--inventory-crafting-table',
        rows: (params) => {
          // TODO: get these from the API
          return [];
        },
        rowActions: {
          advanceCrafting: {
            icon: 'fa-solid fa-hammer',
            onClick: (params) => {
              // TODO
            },
            condition: (params) => params.editable,
            tooltip: 'TODO: Advance Crafting loc key from module',
          },
          cancelCrafting: {
            icon: 'fa-solid fa-trash',
            onClick: (params) => {
              // TODO
            },
            condition: (params) => params.editable,
            tooltip: 'TODO: Cancel Crafting loc key from module',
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
        id: 'tidy5e-sheet--wow-crafting-button',
        onClick: (params) => {
          warcraftApi.crafting.openCrafting(params.document);
        },
        condition: (params) => params.editable,
      },
    });
  }
}
