import type { TidyComponentRegistry } from 'src/types/registry.types';
import GenericActionButton from 'src/components/table-quadrone/table-buttons/GenericActionButton.svelte';
import HtmlColumn from 'src/sheets/quadrone/item/columns/HtmlColumn.svelte';
import ProgressColumn from 'src/sheets/quadrone/item/columns/ProgressColumn.svelte';

export function getRegistryComponents(): TidyComponentRegistry {
  return {
    rowActions: {
      GenericActionButton: GenericActionButton,
    },
    columns: {
      HtmlColumn: HtmlColumn,
      ProgressColumn: ProgressColumn,
    }
  };
}
