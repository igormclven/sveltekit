<script lang="ts">
  interface Props {
    value: number;
    label: string;
    showValue?: boolean;
    tone?: "accent" | "success";
  }

  let { value, label, showValue = true, tone = "accent" }: Props = $props();
  const clamped = $derived(Math.min(100, Math.max(0, Math.round(value))));
</script>

<div class="progress">
  {#if showValue}
    <div class="progress-head">
      <span class="progress-label">{label}</span>
      <span class="progress-value">{clamped}%</span>
    </div>
  {/if}
  <div
    class="progress-track"
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={clamped}
    aria-valuetext={`${clamped}%`}
  >
    <div class={["progress-fill", `progress-fill--${tone}`]} style={`width: ${clamped}%`}></div>
  </div>
</div>

<style>
  .progress {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    width: 100%;
  }

  .progress-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
    font-size: 0.86rem;
  }

  .progress-label {
    color: var(--text-muted);
    font-weight: 650;
  }

  .progress-value {
    font-weight: 800;
  }

  .progress-track {
    height: 0.65rem;
    overflow: hidden;
    border-radius: var(--radius-full);
    background: var(--surface-strong);
  }

  .progress-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--accent-strong), var(--accent));
    transition: width 0.35s ease;
  }

  .progress-fill--success {
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--success) 80%, black),
      var(--success)
    );
  }
</style>
