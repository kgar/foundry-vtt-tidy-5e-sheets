<script lang="ts">
  import TidyTable from 'src/components/table-quadrone/TidyTable.svelte';
  import TidyTableHeaderCell from 'src/components/table-quadrone/TidyTableHeaderCell.svelte';
  import TidyTableHeaderRow from 'src/components/table-quadrone/TidyTableHeaderRow.svelte';
  import TidyTableCustomHeaderCells from 'src/components/table-quadrone/parts/TidyTableCustomHeaderCells.svelte';
  import { CONSTANTS } from 'src/constants';
  import { FoundryAdapter } from 'src/foundry/foundry-adapter';
  import { RowActionRuntime } from 'src/runtime/table-row-actions/RowActionRuntime';
  import { getSearchResultsContext } from 'src/features/search/search.svelte';
  import { getGroupSheetQuadroneContext } from 'src/sheets/sheet-context.svelte';
  import { ThemeQuadrone } from 'src/theme/theme-quadrone.svelte';
  import BastionFacilityRow from './BastionFacilityRow.svelte';
  import BastionMemberRow from './BastionMemberRow.svelte';
  import OccupantSummaryTooltip from 'src/tooltips/OccupantSummaryTooltip.svelte';
  import { setContext } from 'svelte';
  import { ColumnRuntime } from 'src/runtime/table-columns/ColumnRuntime';

  interface Props {
    sectionsInlineWidth: number;
  }

  let { sectionsInlineWidth }: Props = $props();

  let context = $derived(getGroupSheetQuadroneContext());

  let isBasicTheme = $derived(
    ThemeQuadrone.getSheetThemeSettings({ doc: context.document })
      .useBasicTheme ?? false,
  );

  const localize = FoundryAdapter.localize;

  // One tooltip for the whole table; every occupancy cell borrows it.
  let occupantSummaryTooltip = $state<OccupantSummaryTooltip | undefined>();
  setContext(
    CONSTANTS.SVELTE_CONTEXT.OCCUPANT_SUMMARY_TOOLTIP,
    () => occupantSummaryTooltip,
  );

  const searchResults = getSearchResultsContext();

  let members = $derived(context.bastionsContext.members);

  let section = $derived({
    key: 'facilities',
    label: 'TYPES.Item.facilityPl',
    show: true,
    dataset: {},
    sectionActions: [],
    columns: members[0]?.columns ?? ColumnRuntime.EMPTY_COLUMN_SPECS,
  });

  // Member and facility rows each carry exactly one action: the context menu opener.
  let rowActionInfo = $derived(
    RowActionRuntime.getRowActionWidthInfo(members, () => []),
  );

  let hiddenColumns = $derived(
    ColumnRuntime.determineHiddenColumns(
      sectionsInlineWidth - rowActionInfo.widthPx,
      section.columns,
    ),
  );

  /** Special facilities first, mirroring the character sheet's bastion tab. */
  function getFacilities(member: (typeof members)[number]) {
    return [
      ...member.facilities.special.builtFacilities,
      ...member.facilities.basic.builtFacilities,
    ];
  }

  let facilityCount = $derived(
    members.reduce(
      (count, member) =>
        count +
        getFacilities(member).filter((chosen) =>
          searchResults.show(chosen.facility.uuid),
        ).length,
      0,
    ),
  );

  let showTable = $derived(
    members.some((member) => searchResults.show(member.member.actor.uuid)) ||
      !searchResults.isSearching,
  );
</script>

<OccupantSummaryTooltip
  bind:this={occupantSummaryTooltip}
  sheetDocument={context.document}
/>

{#if showTable}
  <TidyTable
    key={section.key}
    class="bastion-facilities"
    expandedOverride={searchResults.isSearching ? showTable : undefined}
  >
    {#snippet header()}
      <TidyTableHeaderRow class={!isBasicTheme ? 'theme-dark' : ''}>
        <TidyTableHeaderCell primary={true}>
          <h3>
            {localize(section.label)}
            <span class="table-header-count">{facilityCount}</span>
          </h3>
        </TidyTableHeaderCell>

        <TidyTableCustomHeaderCells {context} {section} {hiddenColumns} />

        <TidyTableHeaderCell
          class="header-cell-actions"
          columnWidth="{rowActionInfo.widthRems}rem"
          data-tidy-column-key={CONSTANTS.COLUMN_KEY_ROW_ACTIONS}
        />
      </TidyTableHeaderRow>
    {/snippet}
    {#snippet body()}
      {#each members as member (member.member.actor.uuid)}
        <div
          class={[
            'tidy-table-bastion-row',
            { hidden: !searchResults.show(member.member.actor.uuid) },
          ]}
        >
          {const facilities = $derived(getFacilities(member))}

          <BastionMemberRow
            {member}
            {hiddenColumns}
            rowActionWidthRems={rowActionInfo.widthRems}
          />

          {#each facilities as chosen (chosen.id)}
            <BastionFacilityRow
              {member}
              {chosen}
              {hiddenColumns}
              rowActionWidthRems={rowActionInfo.widthRems}
            />
          {/each}

          {#if !facilities.length}
            <div class="empty-state-container empty-state-description">
              {localize('TIDY5E.BASTION.Group.Facilities.Empty')}
            </div>
          {/if}
        </div>
      {/each}
    {/snippet}
  </TidyTable>
{/if}
