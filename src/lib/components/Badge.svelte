<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
    children: Snippet;
  }

  let { tone = "neutral", children }: Props = $props();
</script>

<span class={["badge", tone !== "neutral" && `badge--${tone}`]}>
  {@render children()}
</span>
