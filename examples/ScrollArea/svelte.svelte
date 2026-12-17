<script lang="ts">
  import { ScrollArea } from "$lib/purrimer";

  const log = [
    "Mochi knocked a mug off the desk.",
    "Biscuit napped in the laundry basket.",
    "Pebble chased a moth for an hour.",
    "Noodle learned to open the cupboard.",
    "Tofu sat on the keyboard during a call.",
    "Whiskers brought in a leaf, proudly.",
  ];
</script>

<ScrollArea label="Cat log" height={168} width={308}>
  {#each log as line (line)}
    <p style="margin: 0 0 8px; font: 400 14px/20px var(--font-sans); color: var(--fgColor-default)">{line}</p>
  {/each}
</ScrollArea>
