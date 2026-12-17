<script lang="ts">
  import { SizeGrip } from "$lib/purrimer";

  let width = $state(240);
  let height = $state(96);
  let from = { width: 240, height: 96 };
</script>

<div style="position: relative; width: {width}px; height: {height}px; border: 1px solid var(--borderColor-default); border-radius: 6px; background: var(--bgColor-muted)">
  <span style="position: absolute; right: 2px; bottom: 2px; display: flex">
    <SizeGrip label="Resize panel" onresizestart={() => (from = { width, height })}
      onresize={(dx, dy) => {
        width = Math.max(120, from.width + dx);
        height = Math.max(64, from.height + dy);
      }} />
  </span>
</div>
