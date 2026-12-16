import type { WorldThemeSetting } from 'src/settings/settings.types';
import type { Item5e } from 'src/types/item.types';
import type { Actor5e } from 'src/types/types';

export type ThemeColorSetting = {
  /** The key of the configurable entity as found in CONFIG.DND5E. For example, `veryrare` for the "Very Rare" item rarity */
  key: string;
  /** A valid color for CSS. */
  value: string;
};

export type ThemeSettings = {
  accentColor: string;
  useBasicTheme: boolean;
  useHeaderBackground: boolean;
  headerColor: string;
  actorHeaderBackground: string;
  headerBackgroundColor: string;
  itemSidebarBackground: string;
  portraitShape: PortraitShape | undefined;
  rarityColors: Record<string, string>;
  spellPreparationMethodColors: Record<string, string>;
  // etc. settings here ;)
};

/** The supported theme data format(s). */
export type ThemeData = ThemeDataV2 | ThemeDataV3;

export type ThemeBundle = ThemeDataV3[];

export type ThemeDataV2 = {
  version: 2;
} & Partial<ThemeSettings>;

export type ThemeDataV3 = {
  version: 3;
} & Partial<WorldThemeSetting>;

export type ThemeQuadroneStyleRule = {
  property: string;
  value: string;
};

export type ThemeQuadroneStyleDeclaration = {
  selector: string;
  ruleset: ThemeQuadroneStyleRule[];
  identifier: string;
};

// TODO: Identify the various usages of this Options type and extract multiple alternatives based on their unique uses. There is too much sharing here.
export type ThemeSettingsConfigurationOptions = {
  /**
   * Optional document whose theming is being configured.
   * If not provided, then World Theme Settings are assumed.
   */
  doc?: any;
  /**
   * Use these theme settings when applying the appropriate CSS updates.
   */
  settingsOverride?: ThemeSettings;
  /**
   * Some applications are related to a document but are
   * a separate dialog. This ID override ensures they receive
   * their own style declarations related to their related document.
   */
  idOverride?: string;
  /**
   * Use world theme settings as a baseline when deriving the final styles.
   * Set to false when performing activities like presenting a Sheet-specific Theme Settings form.
   * default: true
   */
  applyWorldThemeSetting?: boolean;
  /** Optional callback to use after settings have been applied. */
  callback?: (params: { settingsOverride?: ThemeSettings }) => void;
  /** Alternative default settings. */
  alternateDefaults?: Partial<ThemeSettings>;
};

export type PortraitShape =
  | 'transparent'
  | 'round'
  | 'square'
  | 'full'
  | 'token';

export type ThemeFilterData = {
  /**
   * The current effective theme mode for the target document.
   */
  themeMode: 'light' | 'dark' | string;
  /** The folder of the target document. An empty string means the top-level. */
  folder: string;
  /** The target document to consider, whether an Actor or Item. */
  document: Actor5e | Item5e;
};
