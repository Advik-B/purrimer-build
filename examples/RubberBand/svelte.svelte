<script lang="ts">
  import { RubberBand } from "$lib/purrimer";

  const cats = ["Whiskers", "Mochi", "Biscuit", "Pebble", "Noodle", "Tofu"];
  let picked = $state(["whiskers", "mochi", "pebble", "noodle"]);
</script>

<div style="width: 304px">
  <RubberBand height={104} geometry={{ x: 56, y: 24, width: 120, height: 56 }} onselectionend={(_, keys) => (picked = keys)}>
    <div style="display: grid; grid-template-columns: repeat(3, 96px); gap: 8px">
      {#each cats as cat (cat)}
        <div data-rubber-key={cat.toLowerCase()}
          style="display: flex; align-items: center; justify-content: center; height: 48px; border-radius: 6px; font: 500 14px/20px var(--font-sans); color: var(--fgColor-default)"
          style:background={picked.includes(cat.toLowerCase()) ? "var(--bgColor-accent-muted)" : "var(--bgColor-muted)"}>{cat}</div>
      {/each}
    </div>
  </RubberBand>
</div>
