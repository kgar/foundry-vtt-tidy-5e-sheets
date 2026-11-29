import type {
  ApiBlockRegistration,
  BlockRegistration,
  RegisteredBlock,
} from 'src/api/api.blocks.types';
import { CONSTANTS } from 'src/constants';
import { lazy } from 'src/features/reactivity/lazy.svelte';
import type { ConfiguredBlock } from 'src/types/registry.types';
import { warn } from 'src/utils/logging';

class TidyBlockRuntimeImpl {
  protected _blocks: Map<string, BlockRegistration> = new Map();
  protected _supportedDocumentNames = [
    CONSTANTS.DOCUMENT_NAME_ACTOR,
    CONSTANTS.DOCUMENT_NAME_ITEM,
  ];

  lazyConfiguredBlocks = lazy(() => this.#generateConfig());

  register(registration: ApiBlockRegistration) {
    const blocks = Array.isArray(registration.definition)
      ? registration.definition
      : [registration.definition];

    // Prepare targets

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

    for (const block of blocks) {
      if (this._blocks.has(block.id)) {
        if (registration.overwrite === undefined) {
          warn(
            `Block with ID ${block.id} is being overwritten by another registration ` +
              'with the same ID. If this is intentional, set the registration parameter ' +
              '"overwrite" to true. If not, set it to false, and it will not overwrite.',
          );
        } else if (!registration.overwrite) {
          continue;
        }
      }

      this._blocks.set(block.id, {
        ...registration,
        target: { documentNames, documentTypes, tabIds },
        definition: block,
      });
    }

    this.lazyConfiguredBlocks.invalidate();

    // TODO: extract tidy5e-sheet.blocksConfigChanged to TidyHooks
    Hooks.callAll('tidy5e-sheet.blocksConfigChanged', CONFIG.TIDY5E);
  }

  #generateConfig(): typeof CONFIG.TIDY5E.blocks {
    const result: typeof CONFIG.TIDY5E.blocks = {
      entries: new Map<string, ConfiguredBlock>(),
      partitions: {},
      // TODO: uncomment these when Theme 3.0 is in the wild.
      // [SYMBOLS.generated]:
      //   'This config is generated. To ensure external changes are included every time this is generated, ' +
      //   'use the hook "tidy5e-sheet.blocksConfigChanged"',
      // [SYMBOLS.readme]:
      //   'The world theme setting which acts as the world-level fallback ' +
      //   'for all Tidy applicaitons, including sheets and dialogs. ' +
      //   'It is derived by finding the highest-priority theme flagged as the world default.',
    };

    for (const block of this._blocks.values()) {
      result.entries.set(
        block.definition.id,
        this.#configureBlock(block.definition),
      );

      for (const documentName of block.target.documentNames) {
        const configDocumentNames = (result.partitions[documentName] ??= {});

        for (const type of block.target.documentTypes) {
          const configDocumentTypes = (configDocumentNames[type] ??= {});

          for (const tabId of block.target.tabIds) {
            const configTabIds = (configDocumentTypes[tabId] ??= []);

            configTabIds.push(block.definition.id);
          }
        }
      }
    }

    return result;
  }

  #configureBlock(block: RegisteredBlock): ConfiguredBlock {
    // TODO: Transform and refine the block data
    // - resolve component types
    // - prepare it so that it's nearly plug and play, as much as possible
    return block;
  }
}

export const TidyBlockRuntime = new TidyBlockRuntimeImpl();
