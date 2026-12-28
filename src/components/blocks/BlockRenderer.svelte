<script lang="ts">
  import type {
    RenderableBlock,
  } from 'src/types/registry.types';

  type Props = {
    block: RenderableBlock;
  };

  let { block }: Props = $props();

  const Component = $derived(block.component);
</script>

<Component {...block.props} />
