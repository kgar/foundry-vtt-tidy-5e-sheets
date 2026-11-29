import type {
  ApiBlockRegistration,
  BlockRegistration,
} from 'src/api/api.blocks.types';
import { warn } from 'src/utils/logging';

class TidyBlockRuntimeImpl {
  protected _blocks: Map<string, BlockRegistration> = new Map();

  register(registration: ApiBlockRegistration) {
    const blocks = Array.isArray(registration.definition)
      ? registration.definition
      : [registration.definition];

    for (const block of blocks) {
      if (this._blocks.has(block.id)) {
        if (registration.overwrite === undefined) {
          warn(
            `Block with ID ${block.id} is being overwritten by another registration ` +
              'with the same ID. If this is intentional, parameter "overwrite" to true. If not, set it to false.',
          );
        } else if (!registration.overwrite) {
          continue;
        }
      }

      this._blocks.set(block.id, { ...registration, definition: block });
    }
  }
}

export const TidyBlockRuntime = new TidyBlockRuntimeImpl();
