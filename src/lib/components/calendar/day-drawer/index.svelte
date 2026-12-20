<script lang="ts">
  import type { Snippet } from "svelte";
  import XIcon from "@lucide/svelte/icons/x";
  import { m } from "#lib/paraglide/messages.js";

  interface Props {
    open: boolean;
    /** Heading, e.g. the long date. */
    title: string;
    /** Accessible name, e.g. `Availability for Thu, Nov 12`. */
    label: string;
    onclose: () => void;
    children: Snippet;
  }

  const { open, title, label, onclose, children }: Props = $props();

  let dialog = $state<HTMLDialogElement>();

  // A modal <dialog> brings focus trapping, Escape and focus return for free.
  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });

  /** Clicks on the backdrop land on the <dialog> itself, outside the sheet. */
  function handleClick(event: MouseEvent) {
    if (event.target === dialog) dialog?.close();
  }
</script>

<dialog
  bind:this={dialog}
  aria-label={label}
  class="sheet glass-card m-0 mt-auto max-h-[70dvh] w-full max-w-none rounded-t-3xl rounded-b-none border-b-0 p-0 text-foreground"
  onclose={onclose}
  onclick={handleClick}
>
  <div class="flex max-h-[70dvh] flex-col px-5 pt-3 pb-5">
    <div class="idol-ribbon mx-auto mb-3 h-1 w-10 flex-none rounded-full" aria-hidden="true"></div>
    <div class="mb-4 flex flex-none items-center justify-between gap-3 border-b border-(--glass-border) pb-3">
      <h3 class="text-base font-extrabold">{title}</h3>
      <button
        type="button"
        class="glass-pill grid size-9 flex-none cursor-pointer place-items-center rounded-full hover:bg-accent"
        onclick={() => dialog?.close()}
        aria-label={m.calendar_close_availability()}
      >
        <XIcon class="size-5" aria-hidden="true" />
      </button>
    </div>
    <div class="flex-1 overflow-y-auto">
      {@render children()}
    </div>
  </div>
</dialog>

<style>
  .sheet {
    /* The glass is too see-through over the page for a sheet that sits on top. */
    background-color: var(--glass-strong);
  }
  .sheet::backdrop {
    background-color: rgb(18 14 43 / 0.45);
  }

  @media (prefers-reduced-motion: no-preference) {
    .sheet {
      transition:
        translate 0.35s cubic-bezier(0.32, 0.72, 0, 1),
        overlay 0.35s allow-discrete,
        display 0.35s allow-discrete;
      translate: 0 100%;
    }
    .sheet[open] {
      translate: 0 0;
    }
    @starting-style {
      .sheet[open] {
        translate: 0 100%;
      }
    }
    .sheet::backdrop {
      transition:
        background-color 0.3s,
        overlay 0.3s allow-discrete,
        display 0.3s allow-discrete;
    }
    @starting-style {
      .sheet[open]::backdrop {
        background-color: rgb(18 14 43 / 0);
      }
    }
  }
</style>
