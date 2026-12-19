<script lang="ts">
  import type { ClassValue } from "svelte/elements";

  import { cn } from "#lib/utils.ts";

  interface Props {
    class?: ClassValue;
    /** Four-point glint (default) or a five-point star. */
    shape?: "glint" | "star";
    style?: string;
  }

  const { class: className, shape = "glint", style }: Props = $props();
</script>

<!-- Purely decorative: hidden from assistive tech and never focusable. -->
<svg
  class={cn("pointer-events-none size-4 fill-current", className)}
  {style}
  viewBox="0 0 24 24"
  aria-hidden="true"
  focusable="false"
>
  {#if shape === "star"}
    <path
      d="M12 2.2l2.7 6 6.5.7-4.9 4.4 1.4 6.4L12 16.4l-5.7 3.3 1.4-6.4-4.9-4.4 6.5-.7z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
  {:else}
    <path d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12 6.6-.9 11.1-5.4 12-12z" />
  {/if}
</svg>
