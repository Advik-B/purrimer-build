<script lang="ts">
  import { Splitter } from "$lib/purrimer";

  const pane = "padding: 12px; font: 14px/20px var(--font-sans)";
</script>

{#snippet files()}<div style="{pane}; color: var(--fgColor-muted)">Files</div>{/snippet}
{#snippet editor()}<div style="{pane}; color: var(--fgColor-default)">Editor</div>{/snippet}
{#snippet terminal()}<div style="{pane}; color: var(--fgColor-muted)">Terminal</div>{/snippet}
{#snippet right()}<Splitter orientation="vertical" sizes={[3, 2]} panes={[editor, terminal]} />{/snippet}

<div style="height: 168px; border: 1px solid var(--borderColor-default); border-radius: 6px; overflow: hidden">
  <Splitter sizes={[3, 7]} panes={[files, right]} />
</div>
