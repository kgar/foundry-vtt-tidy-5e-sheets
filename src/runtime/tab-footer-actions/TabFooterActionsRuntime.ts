import type {
  ApiTabFooterActionRegistration,
  RegisteredTabFooterAction,
  TabFooterActionRegistration,
} from 'src/api/api.types';
import type { ConfiguredTabFooterAction } from '../types';
import { lazy } from 'src/features/reactivity/lazy.svelte';
import { CONSTANTS } from 'src/constants';
import { warn } from 'src/utils/logging';

class TabFooterActionsRuntimeImpl {
  protected _entries: Map<string, TabFooterActionRegistration> = new Map();

  // TODO: Supported Document Names need to be shared somewhere central, like CONSTANTS.
  protected _supportedDocumentNames = [
    CONSTANTS.DOCUMENT_NAME_ACTOR,
    CONSTANTS.DOCUMENT_NAME_ITEM,
  ];

  lazyConfigurationTabFooterAction = lazy(() => this.#generateConfig());

  register(registration: ApiTabFooterActionRegistration) {
    const entries = Array.isArray(registration.definition)
      ? registration.definition
      : [registration.definition];

    const documentNames = registration.target.documentNames ?? [];

    if (!documentNames.length) {
      documentNames.push(...this._supportedDocumentNames);
    }

    const documentTypes = registration.target.documentTypes ?? [];

    if (!documentTypes.length) {
      for (const documentName of documentNames) {
        documentTypes.push(...(foundry.documents[documentName]?.TYPES ?? []));
      }
    }

    const tabIds = registration.target.tabIds ?? [];

    if (!tabIds.length) {
      tabIds.push(CONSTANTS.TAB_ID_DEFAULT);
    }

    // Permute definitions into single entries

    for (const entry of entries) {
      if (this._entries.has(entry.id)) {
        if (registration.overwrite === undefined) {
          warn(
            `Tab Footer Action with ID ${entry.id} is being overwritten by another registration ` +
              'with the same ID. If this is intentional, set the registration parameter ' +
              '"overwrite" to true. If not, set it to false, and it will not overwrite.',
          );
        } else if (!registration.overwrite) {
          continue;
        }
      }

      this._entries.set(entry.id, {
        ...registration,
        target: { documentNames, documentTypes, tabIds },
        definition: entry,
      });
    }

    this.lazyConfigurationTabFooterAction.invalidate();
  }

  #generateConfig(): typeof CONFIG.TIDY5E.tabFooterActions {
    const result: typeof CONFIG.TIDY5E.tabFooterActions = {
      entries: new Map<string, ConfiguredTabFooterAction>(),
      partitions: {},
      // TODO: uncomment these when Theme 3.0 is in the wild.
      // [SYMBOLS.generated]:
      //   'This config is generated. To ensure external changes are included every time this is generated, ' +
      //   'use the hook "tidy5e-sheet.tabFooterActionsConfigChanged"',
      // [SYMBOLS.readme]: 'TODO: readme here',
    };

    // Permute definitions into single entries

    for (const entry of this._entries.values()) {
      result.entries.set(
        entry.definition.id,
        this.#configureEntry(entry.definition),
      );

      // TODO: Share this partitioning utility somewhere.
      for (const documentName of entry.target.documentNames) {
        const configDocumentNames = (result.partitions[documentName] ??= {});

        for (const type of entry.target.documentTypes) {
          const configDocumentTypes = (configDocumentNames[type] ??= {});

          for (const tabId of entry.target.tabIds) {
            const configTabIds = (configDocumentTypes[tabId] ??= []);

            configTabIds.push(entry.definition.id);
          }
        }
      }
    }

    return result;
  }

  #configureEntry(entry: RegisteredTabFooterAction): ConfiguredTabFooterAction {
    // TODO: Refine and configure as needed.
    return entry;
  }
}

export const TabFooterActionsRuntime = new TabFooterActionsRuntimeImpl();
