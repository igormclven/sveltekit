<script lang="ts">
  import type { Snippet } from "svelte";

  interface TabItem {
    id: string;
    label: string;
    content: Snippet;
  }

  interface Props {
    label: string;
    tabs: TabItem[];
  }

  let { label, tabs }: Props = $props();
  const uid = $props.id();
  let selected = $state(0);
  let buttons: HTMLButtonElement[] = $state([]);

  function select(index: number) {
    selected = index;
  }

  function onKeydown(event: KeyboardEvent, index: number) {
    let next: number;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    select(next);
    buttons[next]?.focus();
  }
</script>

<div class="tabs">
  <div class="tab-list" role="tablist" aria-label={label}>
    {#each tabs as tab, index (tab.id)}
      <button
        bind:this={buttons[index]}
        type="button"
        role="tab"
        id={`${uid}-tab-${tab.id}`}
        class={["tab", selected === index && "tab--active"]}
        aria-selected={selected === index}
        aria-controls={`${uid}-panel-${tab.id}`}
        tabindex={selected === index ? 0 : -1}
        onclick={() => select(index)}
        onkeydown={(event) => onKeydown(event, index)}
      >
        {tab.label}
      </button>
    {/each}
  </div>
  {#each tabs as tab, index (tab.id)}
    <div
      role="tabpanel"
      id={`${uid}-panel-${tab.id}`}
      aria-labelledby={`${uid}-tab-${tab.id}`}
      class="tab-panel"
      hidden={selected !== index}
      tabindex="0"
    >
      {#if selected === index}
        {@render tab.content()}
      {/if}
    </div>
  {/each}
</div>

<style>
  .tab-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    padding: 0.3rem;
    border-radius: var(--radius-full);
    background: var(--surface-muted);
  }

  .tab {
    min-height: 2.3rem;
    padding: 0.4rem 0.9rem;
    border: 0;
    border-radius: var(--radius-full);
    background: transparent;
    color: var(--text-muted);
    font-size: 0.88rem;
    font-weight: 700;
  }

  .tab:hover {
    color: var(--text);
  }

  .tab--active {
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-sm);
  }

  .tab-panel {
    margin-top: 1rem;
    border-radius: var(--radius-sm);
  }
</style>
