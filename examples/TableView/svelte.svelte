<script lang="ts">
  import { TableView, type TableSort } from "$lib/purrimer";

  let sort: TableSort | null = $state({ key: "size", order: "desc" });
  let selectedRows = $state([1]);
</script>

<div style="width: 388px">
  <TableView label="Components" height={168} sortingEnabled bind:sort bind:selectedRows
    columns={[{ key: "name", label: "Name" }, { key: "group", label: "Group", width: 120 }, { key: "size", label: "Lines", width: 88, align: "right" }]}
    rows={[
      { name: "Button", group: "Controls", size: 214 },
      { name: "ListView", group: "Item views", size: 1553 },
      { name: "Splitter", group: "Containers", size: 640 },
      { name: "Dial", group: "Controls", size: 512 },
    ]} />
</div>
