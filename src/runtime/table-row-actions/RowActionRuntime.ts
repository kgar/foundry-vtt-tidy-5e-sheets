import { foundryCoreSettings } from 'src/settings/settings.svelte';
import type { TidyConfig } from 'src/types/registry.types';
import type { TableRowAction } from 'src/types/row-actions.types';
import { checkCondition } from 'src/utils/iteration';
import { warn } from 'src/utils/logging';

type ConditionArgs<T extends TableRowAction<any, any, any>> =
  T['condition'] extends ((args: infer A) => boolean) | undefined ? A : never;

type TDomain = keyof TidyConfig['rowActions']['partitions'];

type TRowAction = TableRowAction<any, any, any>;

class RowActionRuntimeImpl {
  /**
   * Gets the row actions for a single row.
   */
  getRowActions(
    domain: TDomain,
    args: ConditionArgs<TRowAction>,
  ): TRowAction[] {
    const result = [];

    const rowActions = CONFIG.TIDY5E.rowActions.partitions[domain];

    for (const key of rowActions) {
      const action = CONFIG.TIDY5E.rowActions.entries[key] as
        TRowAction | undefined;

      if (action && checkCondition(action, args)) {
        result.push(action);
      } else if (!action) {
        warn('Action not found', false, {
          key,
          domain,
          action,
          args,
        });
      }
    }

    return result;
  }

  // TODO: Determine how to make managing row action styles less hardcoded and more configured.
  calculateRowActionWidthRems(rowActionCount: number) {
    let paddingX = 0.1875;
    let buttonWidth = 1.5;
    return buttonWidth * rowActionCount + paddingX;
  }

  getRowActionWidthInfo<TEntry>(
    entries: TEntry[],
    rowActionFn: (entry: TEntry) => any[] | undefined,
    sectionActions: any[] = [],
  ) {
    let maxRowActionsCount = 1;

    for (const entry of entries) {
      maxRowActionsCount = Math.max(
        maxRowActionsCount,
        (rowActionFn(entry) ?? []).length,
      );
    }

    maxRowActionsCount = Math.max(maxRowActionsCount, sectionActions.length);

    const widthRems = this.calculateRowActionWidthRems(maxRowActionsCount);
    const widthPx = widthRems * foundryCoreSettings.value.fontSizePx;

    return {
      maxRowActionsCount,
      widthRems,
      widthPx,
    };
  }
}

export const RowActionRuntime = new RowActionRuntimeImpl();
