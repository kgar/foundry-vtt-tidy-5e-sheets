import TableBlock from 'src/components/blocks/TableBlock.svelte';
import type {
  ConfiguredBlock,
  ConfiguredTableBlock,
  RenderableBlock,
} from 'src/types/registry.types';

class BlocksImpl {
  resolve(document: any, block: ConfiguredBlock): RenderableBlock | undefined {
    switch (block.type) {
      case 'table':
        return resolveTableBlock(block);
    }

    return undefined;
  }
}

function resolveTableBlock(
  block: ConfiguredTableBlock,
): RenderableBlock | undefined {
  // TODO: get them props!
    
  const renderable: RenderableBlock = {
    component: TableBlock,
    props,
  };
}

export const Blocks = new BlocksImpl();
