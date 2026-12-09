import type {
  ApiColumnRegistration,
  ColumnRegistration,
} from 'src/api/api.types';
import { CONSTANTS } from 'src/constants';
import { lazy } from 'src/features/reactivity/lazy.svelte';
import { foundryCoreSettings } from 'src/settings/settings.svelte';
import type {
  ColumnSpecification,
  ColumnPartitionOptions,
  SectionColumnSpecifications,
  ConfiguredColumnSpecification,
} from 'src/types/columns.types';
import type { TidyConfig } from 'src/types/registry.types';
import { checkCondition } from 'src/utils/iteration';
import { warn } from 'src/utils/logging';

type TDomain = keyof TidyConfig['columns']['partitions'];
type TColumnSpecification = ColumnSpecification<any, any, any, any>;

export class ColumnRuntimeImpl {
  readonly EMPTY_COLUMN_SPECS: SectionColumnSpecifications<
    ConfiguredColumnSpecification<TColumnSpecification>
  > = Object.freeze({
    map: {},
    prioritized: [],
    sorted: [],
  });

  _minWidthRems: number = CONSTANTS.COLUMN_PRIMARY_MIN_WIDTH_REMS;
  _entries: Map<string, ColumnRegistration> = new Map();

  // TODO: Supported Document Names need to be shared somewhere central, like CONSTANTS.
  protected _supportedDocumentNames = [
    CONSTANTS.DOCUMENT_NAME_ACTOR,
    CONSTANTS.DOCUMENT_NAME_ITEM,
  ];

  lazyConfigurationColumns = lazy(() => this.#generateConfig());

  register(registration: ApiColumnRegistration) {
    const entries = Array.isArray(registration.definition)
      ? registration.definition
      : [registration.definition];

    // const documentNames = registration.target.documentNames ?? [];

    // if (!documentNames.length) {
    //   documentNames.push(...this._supportedDocumentNames);
    // }

    // const documentTypes = registration.target.documentTypes ?? [];

    // if (!documentTypes.length) {
    //   for (const documentName of documentNames) {
    //     documentTypes.push(...(foundry.documents[documentName]?.TYPES ?? []));
    //   }
    // }

    // const tabIds = registration.target.tabIds ?? [];

    // if (!tabIds.length) {
    //   tabIds.push(CONSTANTS.TAB_ID_DEFAULT);
    // }

    // const sectionKeys = registration.target.sectionKeys ?? [];

    // if (!sectionKeys.length) {
    //   sectionKeys.push(CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT);
    // }

    // // Permute definitions into single entries

    // for (const entry of entries) {
    //   if (this._entries.has(entry.id)) {
    //     if (registration.overwrite === undefined) {
    //       warn(
    //         `Tab Footer Action with ID ${entry.id} is being overwritten by another registration ` +
    //           'with the same ID. If this is intentional, set the registration parameter ' +
    //           '"overwrite" to true. If not, set it to false, and it will not overwrite.',
    //       );
    //     } else if (!registration.overwrite) {
    //       continue;
    //     }
    //   }

    //   this._entries.set(entry.id, {
    //     ...registration,
    //     target: { documentNames, documentTypes, tabIds },
    //     definition: entry,
    //   });
    // }
  }

  #generateConfig() {
    // TODO
  }

  getColumnSpecifications(
    domain: TDomain,
    options: ColumnPartitionOptions,
  ): SectionColumnSpecifications<
    ConfiguredColumnSpecification<TColumnSpecification>
  > {
    for (let type of [
      options.sheetDocument.type,
      CONSTANTS.COLUMN_SPEC_TYPE_KEY_DEFAULT,
    ]) {
      if (!type) {
        continue;
      }

      for (let tab of [
        options.tabId,
        CONSTANTS.COLUMN_SPEC_TAB_KEY_DEFAULT,
      ].filter((o) => !!o)) {
        if (!tab) {
          continue;
        }

        for (let section of [
          options.sectionKey,
          CONSTANTS.COLUMN_SPEC_SECTION_KEY_DEFAULT,
        ].filter((o) => !!o)) {
          if (!section) {
            continue;
          }

          const partitionData =
            CONFIG.TIDY5E.columns?.partitions[domain]?.[type]?.[tab]?.[section];

          if (!partitionData) {
            continue;
          }

          const map: Record<
            string,
            ConfiguredColumnSpecification<TColumnSpecification>
          > = {};
          const allSpecs: ConfiguredColumnSpecification<TColumnSpecification>[] =
            [];

          for (const [key, data] of Object.entries(partitionData)) {
            const spec = CONFIG.TIDY5E.columns.entries[
              key as keyof TidyConfig['columns']['entries']
            ] as TColumnSpecification | undefined;

            if (!spec) {
              warn('Column not found', false, {
                domain,
                tab,
                section,
                key,
                data,
                options,
              });

              continue;
            }

            if (!checkCondition(spec, options)) {
              continue;
            }

            const configuredSpec: ConfiguredColumnSpecification<TColumnSpecification> =
              {
                key,
                ...spec,
                ...data,
              };

            map[key] = configuredSpec;

            allSpecs.push(configuredSpec);
          }

          const sorted = allSpecs
            .toSorted((a, b) => a.order - b.order)
            .map((s) => s.key);
          const prioritized = allSpecs
            .toSorted((a, b) => b.priority - a.priority)
            .map((s) => s.key);

          return {
            sorted,
            prioritized,
            map,
          };
        }
      }
    }

    return {
      sorted: [],
      map: {},
      prioritized: [],
    };
  }

  determineHiddenColumns(
    inlineSizePx: number,
    schematics: SectionColumnSpecifications<TColumnSpecification>,
    minWidthRemsOverride?: number,
  ): Set<string> {
    let minWidthRems = minWidthRemsOverride ?? this._minWidthRems;
    let availableRems = inlineSizePx / foundryCoreSettings.value.fontSizePx;

    let toHide = new Set<string>();

    for (const key of schematics.prioritized) {
      const col = schematics.map[key];
      availableRems -= col.widthRems;

      if (availableRems < minWidthRems) {
        toHide.add(key);
      }
    }

    return toHide;
  }
}

export const ColumnRuntime = new ColumnRuntimeImpl();
