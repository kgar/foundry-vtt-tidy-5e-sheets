<script lang="ts">
  import type { ConfiguredTableBlock } from 'src/types/registry.types';

  type Props = {
    block: ConfiguredTableBlock;
  };

  let { block }: Props = $props();
</script>

<p>Imagine an awesome table here!</p>