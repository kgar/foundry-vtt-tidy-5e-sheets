import type { ClassValue, HTMLAttributes } from 'svelte/elements';

/**
 * A block or list of block definitions and how
 * they should be partitioned to Tidy Sheets.
 */
export type ApiBlockRegistration = {
  /**
   * The sheets (and tabs) which should render
   * the block content.
   */
  target: Partial<PartitionTargets>;

  /**
   * The block or list of blocks to register.
   */
  definition: RegisteredBlock | RegisteredBlock[];

  /**
   * Indicates that overwriting existing registered blocks
   * is intentional and should not result in a log.
   */
  overwrite?: boolean;
};

/**
 * A block definition and how it should be partitioned
 * to Tidy Sheets.
 */
export type BlockRegistration = {
  /**
   * The sheets (and tabs) which should render
   * the block content.
   */
  target: PartitionTargets;

  /**
   * The block to register.
   */
  definition: RegisteredBlock;
};

/**
 * Which document names, document types, and tab IDs to target.
 * The logic between names is OR, between types is OR, between tab IDs is OR.
 * The logic between names, types, and tab IDs is AND.
 */
export type PartitionTargets = {
  /**
   * Which document names.
   * @example `["Actor", "Item"]`
   */
  documentNames: string[];

  /**
   * Which document types.
   * @example `["character", "weapon"]`
   */
  documentTypes: string[];

  /**
   * Which tabs.
   * @example `["inventory", "spells", "effects"]`
   */
  tabIds: string[];
};

/**
 * A Tidy Block that can be registered to Tidy's runtime
 * for use in rendering custom content.
 */
export type RegisteredBlock =
  RegisteredTableBlock; /* & OtherBlocksHereAsWeCreateThem */

/* ------------------------------------------------ */
/* Table                                            */
/* ------------------------------------------------ */

/**
 * The definition for a Tidy Table.
 */
export type RegisteredTableBlock<TData = any> = {
  /** Denotes that this is a Tidy Table Block. */
  type: 'table';

  /**
   * A unique identifier for this table.
   * This ID enables section sorting, show/hide,
   * user visibility level, and other features.
   */
  id: string;

  /**
   * A function for getting data rows.
   *
   * @param params   contextual data that is available when
   *                 this function is called.
   * @returns        Row data to be used when rendering rows,
   *                 evaluating filters, sorting, in the Tidy Table
   */
  rows: (params: TableBlockContext) => TData[];

  /** The columns to use for the table. */
  columns: RegisteredTableBlockColumn[];

  /**
   * Optional callback for participating in textual searches in the current tab.
   * @param criteria    the current search criteria
   * @param data        data relevant to the current row
   * 
   * @returns `true` when a match, `false` when not a match.
   */
  onSearch?: (criteria: string, data: { entry: TData }) => boolean;

  /** Optional section actions for this table. */
  sectionActions?: Record<
    string,
    RegisteredSectionAction<TableBlockCommonContext>
  >;

  /** Optional row actions for each row in this table. */
  rowActions?: Record<string, RegisteredTableRowAction<TableBlockRowContext>>;

  /**
   * Optional block to show as expandable/collapsible content
   * under a given row.
   *
   * @param params   contextual data related to the row.
   */
  rowSummary?: (params: TableBlockRowContext) => RegisteredBlock;

  /**
   * HTML attributes to apply to the section
   * which wraps around the table.
   */
  sectionAttributes?: HTMLAttributes<HTMLElement>;

  /**
   * HTML attributes to apply to the table.
   */
  tableAttributes?: HTMLAttributes<HTMLElement>;

  /**
   * Optional CSS Classes to apply to the section
   * which wraps around the table.
   * @see https://github.com/lukeed/clsx
   */
  sectionClass?: ClassValue;

  /**
   * Optional CSS Classes to apply to the table.
   * @see https://github.com/lukeed/clsx
   */
  tableClass?: ClassValue;
};

/**
 * Contextual data for the current table that is being rendered.
 */
export type TableBlockContext = TableBlockCommonContext & {
  /** The tab which is rendering this table. */
  tabId: string;

  /** Optional metadata about this table section. */
  sectionContext?: any;
};

/** Common contextual data for the current table. */
export type TableBlockCommonContext = {
  /** The sheet document. */
  document: any;

  /** Whether the sheet is in edit mode (`true`) or play mode (`false`). */
  unlocked: boolean;

  /** Whether the current user owns this document. */
  owner: boolean;

  /**
   * Whether the document is currently editable.
   * For example, a document in a locked compendium
   * is not editable.
   */
  editable: boolean;
};

/** A column to be included with a Table Block. */
export type RegisteredTableBlockColumn = {
  /** The unique identifier for this column. */
  id: string;

  /**
   * Denotes whether this column will be treated as
   * the primary table column, which has a flexible
   * width and which is never hidden, regardless of
   * the width of the sheet.
   * This is often the name column of most tables.
   */
  primary?: boolean;

  /**
   * A callback top supply the necessary properties
   * for a column.
   * @param params    information necessary for preparing
   *                  this column.
   */
  props: (params: TableBlockRowContext) => any;

  /**
   * An optional callback to denote whether the column
   * should be visible, given the current document information.
   * @param params    contextual data relevant to the section
   *                  to be rendered.
   * @returns         `true` to show, `false` to hide the column.
   */
  condition?: (params: TableBlockContext) => boolean;

  /**
   * Denotes when to show or hide this column when
   * handling sheet width changes. Columns are prioritized
   * against each other, with the lowest priority columns
   * being hidden first when the sheet becomes narrow enough.
   */
  priority?: number;

  /**
   * Display order of the column. The higher the number,
   * the further to the right the column will appear.
   */
  order?: number;
};

/** Contextual information about the current row. */
export type TableBlockRowContext<TData = any> = TableBlockContext & {
  /** The data for this row. */
  entry: TData;
};

/**
 * Configuration for an interactive control for
 * taking an action related to the current section
 * on a given sheet.
 */
export type RegisteredSectionAction<TSectionContext = any> = {
  /** The FontAwesome icon classes to use for this action. */
  icon: string;

  /** Optional tooltip to show. Localization keys also work. */
  tooltip?: string;

  /**
   * An optional callback to denote whether the section action
   * should be visible, given the current document information.
   * @param params    contextual data relevant to the section
   *                  where this action would be executed.
   * @returns         `true` to show, `false` to hide the action.
   */
  condition?: (params: TSectionContext) => boolean;

  /**
   * Handler for when the section action is executed.
   * @param params    contextual data relevant to the section
   *                  where this action was executed.
   * @returns
   */
  onClick: (
    params: TSectionContext & {
      event: MouseEvent & {
        currentTarget: HTMLElement;
      };
    },
  ) => Promise<any> | void;

  /** Optional HTML attributes to apply to the section action. */
  attributes?: HTMLAttributes<HTMLElement>;

  /**
   * Optional CSS Classes to apply to the section action.
   * @see https://github.com/lukeed/clsx
   */
  cssClass: ClassValue;
};

/**
 * Configuration for an interactive control for
 * taking an action related to the current table row
 * in a table on a given sheet.
 */
export type RegisteredTableRowAction<TRowContext = any> = {
  /** The FontAwesome icon classes to use for this action. */
  icon: string;

  /** Optional tooltip to show. Localization keys also work. */
  tooltip?: string;

  /**
   * An optional callback to denote whether the row action
   * should be visible, given the current document information.
   * @param params    contextual data relevant to the table
   *                  row where this action would be executed.
   * @returns         `true` to show, `false` to hide the action.
   */
  condition?: (params: TRowContext) => boolean;

  /**
   * Handler for when the row action is executed.
   * @param params    contextual data relevant to the table
   *                  row where this action was executed.
   * @returns
   */
  onClick: (
    params: TRowContext & {
      event: MouseEvent & { currentTarget: HTMLElement };
    },
  ) => Promise<any> | void;

  /** Optional HTML attributes to apply to the row action. */
  attributes?: HTMLAttributes<HTMLElement>;

  /**
   * Optional CSS Classes to apply to the row action.
   * @see https://github.com/lukeed/clsx
   */
  cssClass?: ClassValue;
};
