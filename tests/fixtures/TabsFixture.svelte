<script lang="ts">
  import Tabs from "../../src/lib/components/Tabs.svelte";
</script>

{#snippet uno()}
  <p>Contenido del panel uno</p>
{/snippet}
{#snippet dos()}
  <p>Contenido del panel dos</p>
{/snippet}
{#snippet tres()}
  <p>Contenido del panel tres</p>
{/snippet}

<Tabs
  label="Pestañas de prueba"
  tabs={[
    { id: "uno", label: "Uno", content: uno },
    { id: "dos", label: "Dos", content: dos },
    { id: "tres", label: "Tres", content: tres },
  ]}
/>
