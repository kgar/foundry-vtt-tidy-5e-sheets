import {
  type RadioSetting,
  type SectionOptionGroup,
} from 'src/settings/editors/sheet-tab-options-settings-editor.svelte';
import { CONSTANTS } from 'src/constants';
import { SheetPinsProvider } from 'src/features/sheet-pins/SheetPinsProvider';
import { FoundryAdapter } from 'src/foundry/foundry-adapter';
import { TidyFlags } from 'src/foundry/TidyFlags';
import type { TabOptions } from 'src/runtime/types';
import { SettingsProvider } from 'src/settings/settings.svelte';
import type { CharacterSheetQuadroneContext } from 'src/types/types';

export function buildCharacterSheetTabOptions(
  context: CharacterSheetQuadroneContext,
  tabId: string,
): TabOptions {
  const localize = FoundryAdapter.localize;

  const organization =
    SettingsProvider.settings.characterSheetTabOrganization.get();

  const optionsGroups: SectionOptionGroup[] = [
    {
      title: 'TIDY5E.SETTINGS.TabOptions.SectionOrganization',
      settings: [
        {
          type: 'radio',
          options: [
            {
              label: localize('TIDY5E.SETTINGS.TabOptions.DefaultPrefix', {
                value: localize(
                  SettingsProvider.settings.characterSheetTabOrganization
                    .options.choices[organization],
                ),
              }),
              value: null,
            },
            {
              label:
                SettingsProvider.settings.characterSheetTabOrganization.options
                  .choices.action,
              value: CONSTANTS.SECTION_ORGANIZATION_ACTION,
            },
            {
              label:
                SettingsProvider.settings.characterSheetTabOrganization.options
                  .choices.origin,
              value: CONSTANTS.SECTION_ORGANIZATION_ORIGIN,
            },
          ],
          prop: TidyFlags.characterSheetTabSectionOrganization.prop,
          doc: context.actor,
          default: null,
        } satisfies RadioSetting<string | null>,
      ],
    },
    {
      title: 'TIDY5E.SETTINGS.TabOptions.IncludeUsableItems',
      settings: [
        {
          type: 'radio',
          options: [
            {
              label: localize('TIDY5E.SETTINGS.TabOptions.DefaultPrefix', {
                value:
                  SettingsProvider.settings.characterSheetTabAutomaticallyIncludeUsableItems.get()
                    ? localize('COMMON.Yes')
                    : localize('COMMON.No'),
              }),
              value: null,
            },
            { label: 'COMMON.Yes', value: true },
            { label: 'COMMON.No', value: false },
          ],
          prop: TidyFlags.characterSheetTabAutomaticallyIncludeUsableItems.prop,
          doc: context.actor,
          default: null,
        } satisfies RadioSetting<boolean | null>,
      ],
    },
  ];

  const tab = context.tabs.find((t) => t.id === tabId);
  const rawTitle: unknown = tab?.title;
  const resolvedTitle =
    typeof rawTitle === 'function'
      ? (rawTitle as () => string)()
      : ((rawTitle as string | undefined) ?? '');
  const tabName = localize(resolvedTitle);
  const defaultSections = context.sheet.createSheetTabOriginSections(context);

  return {
    tabId,
    sections: context.sheetTabSections,
    defaultSections: defaultSections,
    optionsGroups,
    formTitle: localize('TIDY5E.SETTINGS.TabOptions.ConfigureTab.Title', { tabName }),
  };
}
