<script lang="ts">
  type Props = {
    name: string;
    subtitle?: string;
  };

  const { name, subtitle }: Props = $props();
</script>

TODO: {name}