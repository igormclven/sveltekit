<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import Icon from "./Icon.svelte";
  import type { IconName } from "#lib/icons/icon-types.js";

  interface Props extends Omit<HTMLButtonAttributes, "children" | "class"> {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "md" | "sm";
    loading?: boolean;
    icon?: IconName;
    iconAfter?: IconName;
    class?: string;
    children: Snippet;
  }

  let {
    variant = "primary",
    size = "md",
    loading = false,
    icon,
    iconAfter,
    class: className = "",
    children,
    disabled,
    type = "button",
    ...rest
  }: Props = $props();
</script>

<button
  {...rest}
  {type}
  class={["btn", `btn--${variant}`, size === "sm" && "btn--sm", className]}
  disabled={disabled || loading}
  aria-busy={loading || undefined}
>
  {#if loading}
    <span class="button-spinner" aria-hidden="true"></span>
  {:else if icon}
    <Icon name={icon} size={size === "sm" ? 16 : 18} />
  {/if}
  {@render children()}
  {#if iconAfter && !loading}
    <Icon name={iconAfter} size={size === "sm" ? 16 : 18} />
  {/if}
</button>

<style>
  .button-spinner {
    width: 0.95rem;
    height: 0.95rem;
    border: 2px solid currentcolor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
