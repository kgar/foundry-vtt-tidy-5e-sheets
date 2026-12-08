// 💡 Order of imports is important
import { FoundryAdapter } from './foundry/foundry-adapter';
import './css/tidy5e.css';
import { initSettings, SettingsProvider } from './settings/settings.svelte';
import { CONSTANTS } from './constants';
import { Tidy5eSheetsApi } from './api/Tidy5eSheetsApi';
import { initRuntimeOnReady, initRuntime } from './runtime/runtime-init';
import { setupIntegrations } from './integration/integration';
import { TidyHooks } from './foundry/TidyHooks';
import { initKeybindings } from './keybindings/keybind-init';
import { DebugTools } from './utils/DebugTools';
import { Tidy5eContainerSheetQuadrone } from './sheets/quadrone/Tidy5eContainerSheetQuadrone.svelte';
import '@melloware/coloris/dist/coloris.css';
import { Tidy5eItemSheetQuadrone } from './sheets/quadrone/Tidy5eItemSheetQuadrone.svelte';
import { Tidy5eVehicleSheetQuadrone } from './sheets/quadrone/Tidy5eVehicleSheetQuadrone.svelte';
import { Tidy5eCharacterSheetQuadrone } from './sheets/quadrone/Tidy5eCharacterSheetQuadrone.svelte';
import { Tidy5eNpcSheetQuadrone } from './sheets/quadrone/Tidy5eNpcSheetQuadrone.svelte';
import { Theme } from './theme/theme';
import { TidyNotificationsManager } from './features/notifications/TidyNotificationsManager';
import { Tidy5eGroupSheetQuadrone } from './sheets/quadrone/Tidy5eGroupSheetQuadrone.svelte';
import { Tidy5eEncounterSheetQuadrone } from './sheets/quadrone/Tidy5eEncounterSheetQuadrone.svelte';
import { formatResourcePathForCss } from './utils/path';
import { preloadSheetImages } from './utils/preload-images';
import './theme/theme-quadrone-detached';
import * as registry from './registry';
import { SYMBOLS } from './types/registry.types';
import { Tidy5eFactionSheetQuadrone } from './sheets/quadrone/Tidy5eFactionSheetQuadrone.svelte';
import { TidyBlockRuntime } from './runtime/blocks/TidyBlockRuntime';
import { TabFooterActionsRuntime } from './runtime/tab-footer-actions/TabFooterActionsRuntime';
import { TidyDialog } from './features/dialog/TidyDialog.svelte';

Hooks.once('init', () => {
  initSettings();

  // Establish Tidy config registry as early as possible.
  CONFIG.TIDY5E = {
    applications: {
      actor: {
        Tidy5eCharacterSheetQuadrone: Tidy5eCharacterSheetQuadrone,
        Tidy5eEncounterSheetQuadrone: Tidy5eEncounterSheetQuadrone,
        Tidy5eFactionSheetQuadrone: Tidy5eFactionSheetQuadrone,
        Tidy5eGroupSheetQuadrone: Tidy5eGroupSheetQuadrone,
        Tidy5eNpcSheetQuadrone: Tidy5eNpcSheetQuadrone,
        Tidy5eVehicleSheetQuadrone: Tidy5eVehicleSheetQuadrone,
      },
      item: {
        Tidy5eItemSheetQuadrone: Tidy5eItemSheetQuadrone,
        Tidy5eContainerSheetQuadrone: Tidy5eContainerSheetQuadrone,
      },
      TidyDialog: TidyDialog,
    },
    get blocks() {
      return TidyBlockRuntime.lazyConfiguredBlocks.value;
    },
    columns: {
      entries: registry.getColumnsRegistry(),
      partitions: registry.getColumnPartitions(),
    },
    get blocks() {
      return TidyBlockRuntime.lazyConfiguredBlocks.value;
    },
    columns: {
      entries: registry.getColumnsRegistry(),
      partitions: registry.getColumnPartitions(),
    },
    components: registry.getRegistryComponents(),
    description:
      'Version Alpha: Work in progress. Expect API breakage while development on this configuration object continues.',
    item: {
      toggles: {},
      descriptions: {},
    },
    rowActions: {
      entries: registry.getRowActionsRegistry(),
      partitions: registry.getRowActionPartitions(),
    },
    get tabFooterActions() {
      return TabFooterActionsRuntime.lazyConfigurationTabFooterAction.value;
    },
    symbols: SYMBOLS,
    get worldThemes() {
      return Theme.lazyConfiguredWorldThemes.value;
    },
    get worldThemeDefault() {
      return Theme.lazyConfiguredWorldDefaultTheme.value;
    },
    symbols: SYMBOLS,
    get worldThemes() {
      return Theme.lazyConfiguredWorldThemes.value;
    },
    get worldThemeDefault() {
      return Theme.lazyConfiguredWorldDefaultTheme.value;
    },
    utils: registry.getUtils(),
  };

  const documentSheetConfig = foundry.applications.apps.DocumentSheetConfig;

  documentSheetConfig.registerSheet(
    Actor,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eCharacterSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_CHARACTER],
      label: 'TIDY5E.SHEET.Class.Character',
    },
  );

  initRuntime();
  initKeybindings();

  const quadroneItemTypes: string[] = [
    CONSTANTS.ITEM_TYPE_BACKGROUND,
    CONSTANTS.ITEM_TYPE_CLASS,
    CONSTANTS.ITEM_TYPE_CONSUMABLE,
    CONSTANTS.ITEM_TYPE_EQUIPMENT,
    CONSTANTS.ITEM_TYPE_FACILITY,
    CONSTANTS.ITEM_TYPE_FEAT,
    CONSTANTS.ITEM_TYPE_LOOT,
    CONSTANTS.ITEM_TYPE_RACE,
    CONSTANTS.ITEM_TYPE_SPELL,
    CONSTANTS.ITEM_TYPE_SUBCLASS,
    CONSTANTS.ITEM_TYPE_TOOL,
    CONSTANTS.ITEM_TYPE_WEAPON,
  ];

  if (SettingsProvider.settings.truesight.get()) {
    quadroneItemTypes.push(CONSTANTS.ITEM_TYPE_RENOWN);
  }

  documentSheetConfig.registerSheet(
    Item,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eItemSheetQuadrone,
    {
      types: quadroneItemTypes,
      label: 'TIDY5E.SHEET.Class.Item',
    },
  );

  documentSheetConfig.registerSheet(
    Item,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eContainerSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_CONTAINER],
      label: 'TIDY5E.SHEET.Class.Container',
    },
  );

  documentSheetConfig.registerSheet(
    Actor,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eNpcSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_NPC],
      label: 'TIDY5E.SHEET.Class.Npc',
    },
  );

  documentSheetConfig.registerSheet(
    Actor,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eGroupSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_GROUP],
      label: 'TIDY5E.SHEET.Class.Group',
    },
  );

  documentSheetConfig.registerSheet(
    Actor,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eEncounterSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_ENCOUNTER],
      label: 'TIDY5E.SHEET.Class.Encounter',
    },
  );

  if (SettingsProvider.settings.truesight.get())
    documentSheetConfig.registerSheet(
      Actor,
      CONSTANTS.DND5E_SYSTEM_ID,
      Tidy5eFactionSheetQuadrone,
      {
        types: [CONSTANTS.SHEET_TYPE_FACTION],
        label: 'TIDY5E.SHEET.Class.Faction',
      },
    );

  documentSheetConfig.registerSheet(
    Actor,
    CONSTANTS.DND5E_SYSTEM_ID,
    Tidy5eVehicleSheetQuadrone,
    {
      types: [CONSTANTS.SHEET_TYPE_VEHICLE],
      label: 'TIDY5E.SHEET.Class.Vehicle',
    },
  );

  // Tidy has done everything it needs in the init phase. Notify subscribers.
  TidyHooks.tidy5eSheetsInit();
});

Hooks.once('ready', async () => {
  const tidy5eModule = FoundryAdapter.getModule(CONSTANTS.MODULE_ID);
  const api = Tidy5eSheetsApi._getApi();
  tidy5eModule.api = api;

  initRuntimeOnReady();

  TidyHooks.tidy5eSheetsReady(api);

  setupIntegrations(api);

  DebugTools.onReady(api);

  Theme.onReady();

  TidyNotificationsManager.onReady();

  registerCustomTidyRollRequests();

  preloadSheetImages();

  // TODO: Remove this if/when the system adjusts the logic in combatant.mjs: https://github.com/foundryvtt/dnd5e/issues/7531
  Hooks.on('dnd5e.preCombatRecovery', (combatant: any) => {
    // Actively prevent recovery logic when there is no actor to speak of.
    // Yes, I, the Tidy developer, understand that short-circuiting this hook is outside of my normal realm of influence,
    // but if Tidy is being used, we need to prevent these errors from occurring because of Tidy's tokenless/actorless combatants.
    if (!combatant.actor) {
      return false;
    }
  });
});

Hooks.once('setup', async () => {
  const style = document.createElement('style');
  style.id = 'tidy5e-sheet-generated-styles';
  document.head.append(style);

  // Note: When popout is added to core, this may need to be changed to use .sheet.insertRule
  const styleText = Object.entries(CONFIG.DND5E.currencies)
    .map(
      ([key, val]) =>
        `.tidy5e-sheet .currency.${key} { --currency-icon-url: url("${formatResourcePathForCss(
          val.icon,
        )}"); }`,
    )
    .join('\n    ');

  style.textContent = `@layer modules {
    ${styleText}
  }`;
});

function registerCustomTidyRollRequests() {
  CONFIG.DND5E.requests[CONSTANTS.ROLL_REQUEST_ABILITY_KEY] ??= async (
    actor,
    request,
    config,
    { event } = {},
  ) => {
    const data = {};
    foundry.utils.setProperty(data, 'flags.dnd5e.requestResult', {
      actorUuid: actor.uuid,
      requestId: request.id,
    });
    const [roll] =
      (await actor.rollAbilityCheck({ ...config, event }, {}, { data })) ?? [];
    return roll?.parent ?? null;
  };
}
