<script lang="ts" generics="TRowData">
  import TidyTable from '../table-quadrone/TidyTable.svelte';
  import type {
    ConfiguredColumnSpecification,
    SectionColumnSpecifications,
  } from 'src/types/columns.types';
  import type { TidySectionBase } from 'src/types/types';
  import type {
    CommonConditionContextData,
    TableRowAction,
  } from 'src/types/row-actions.types';
  import TidyTableHeaderRow from '../table-quadrone/TidyTableHeaderRow.svelte';
  import { getSheetContext } from 'src/sheets/sheet-context.svelte';
  import TidyTableCustomHeaderCells from '../table-quadrone/parts/TidyTableCustomHeaderCells.svelte';
  import TidyTableHeaderCell from '../table-quadrone/TidyTableHeaderCell.svelte';
  import { CONSTANTS } from 'src/constants';
  import SectionActionsColumnHeader from 'src/sheets/quadrone/item/columns/SectionActionsColumnHeader.svelte';
  import TidyTableRow from '../table-quadrone/TidyTableRow.svelte';
  import TidyTableCustomCells from '../table-quadrone/parts/TidyTableCustomCells.svelte';
  import RowActionsColumn from 'src/sheets/quadrone/item/columns/RowActionsColumn.svelte';
  import type { RegisteredTableBlock } from 'src/api/api.blocks.types';
  import { getSearchResultsContext } from 'src/features/search/search.svelte';

  // TODO: Tidy should supply a randomID for every data row in a given table during processing.
  // TODO: Support search criteria?
  // TODO: Support row action intel
  // TODO: Support column width intel
  // TODO: Support drag/drop?
  // TODO: Support sorting?
  // TODO: Support filtering?
  // TODO: Support context menu?
  // TODO: Support expand/collapse of the section
  // TODO: Support expand/collapse of the rows and row summary?
  // TODO: Design per-row row action generation into the API itself

  type Props = {
    rows: TRowData[];
    rowContext: Record<
      string,
      {
        rowActions: TableRowAction<any, any, CommonConditionContextData>[];
      }
    >;
    section: TidySectionBase & {
      columns: SectionColumnSpecifications<ConfiguredColumnSpecification<any>>;
    };
    onSearch?: RegisteredTableBlock['onSearch'];
  };

  let { rows, rowContext, section, onSearch }: Props = $props();

  const context = getSheetContext();

  const searchContext = getSearchResultsContext();

  const matchedRows = $derived(
    onSearch && searchContext.criteria
      ? rows.filter((row) => onSearch(searchContext.criteria, { entry: row }))
      : rows,
  );

  const todoHiddenColumns = new Set<string>();

  const todoRowActionInfoWidthRems = 2;
  const todoRowActionInfoMaxRowActionsCount = 10;
</script>

<TidyTable
  key={section.key}
  data-custom-section={section.custom ? true : null}
  dataset={section.dataset}
>
  {#snippet header(expanded)}
    <TidyTableHeaderRow
      class={[!context.themeSettings.useBasicTheme ? 'theme-dark' : '']}
    >
      <TidyTableCustomHeaderCells
        hiddenColumns={todoHiddenColumns}
        {section}
        {context}
        {expanded}
        root={true}
      />

      {#if section.sectionActions.length}
        <TidyTableHeaderCell
          class="header-cell-actions"
          columnWidth="{todoRowActionInfoWidthRems}rem"
          data-tidy-column-key={CONSTANTS.COLUMN_KEY_ROW_ACTIONS}
        >
          <SectionActionsColumnHeader
            {section}
            maxRowActionsCount={todoRowActionInfoMaxRowActionsCount}
            sheetDocument={context.document}
          />
        </TidyTableHeaderCell>
      {/if}
    </TidyTableHeaderRow>
  {/snippet}

  {#snippet body()}
    {#if matchedRows.length}
      {#each matchedRows as row}
        {const ctx = $derived(rowContext[/*row.id*/ 'todo'])}

        <TidyTableRow rowClass={['tidy-table-row-v2']}>
          <TidyTableCustomCells
            hiddenColumns={todoHiddenColumns}
            {ctx}
            entry={row}
            {section}
            {context}
          />

          <RowActionsColumn
            columnWidth="{todoRowActionInfoWidthRems}rem"
            rowActions={ctx.rowActions ?? []}
            data={{
              item: row,
              ctx,
            }}
          />
        </TidyTableRow>
      {/each}
    {/if}
  {/snippet}
</TidyTable>
