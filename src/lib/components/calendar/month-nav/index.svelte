<script lang="ts">
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import { m } from "#lib/paraglide/messages.js";

  interface Props {
    /** Already formatted, e.g. `November 2026`. */
    label: string;
    /** Left out when there is no earlier month to show. */
    onprevious?: () => void;
    /** Left out when there is no later month to show. */
    onnext?: () => void;
  }

  const { label, onprevious, onnext }: Props = $props();

  // `aria-disabled` rather than `disabled`, so a button keeps the focus when it reaches the last month.
  const buttonClass =
    "glass-pill grid size-10 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-accent motion-reduce:transition-none aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-(--glass-strong)";
</script>

<div class="flex items-center justify-between gap-2">
  <button type="button" class={buttonClass} onclick={onprevious} aria-disabled={!onprevious} aria-label={m.calendar_previous_month()}>
    <ChevronLeftIcon class="size-5" aria-hidden="true" />
  </button>
  <h2 class="text-lg font-extrabold tracking-wide" aria-live="polite">{label}</h2>
  <button type="button" class={buttonClass} onclick={onnext} aria-disabled={!onnext} aria-label={m.calendar_next_month()}>
    <ChevronRightIcon class="size-5" aria-hidden="true" />
  </button>
</div>
