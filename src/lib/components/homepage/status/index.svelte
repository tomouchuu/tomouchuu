<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import { m } from "#lib/paraglide/messages.js";

  interface Props {
    class?: ClassValue;
    status: "online" | "idle" | "dnd" | "offline";
  }

  const { status, class: className }: Props = $props();
  const labels = {
    online: () => m.status_online(),
    idle: () => m.status_idle(),
    dnd: () => m.status_dnd(),
    offline: () => m.status_offline(),
  };
  let colorClasses = $derived(status === "online" ? "bg-green-500" : status === "idle" ? "bg-yellow-500" : status === "dnd" ? "bg-red-500" : "border-4 border-muted-foreground bg-background");
</script>

<div class={className}>
  {#if status === "online"}
    <span
      class={[
        "absolute -top-1 left-0 inline-flex h-full w-full rounded-full opacity-75 motion-safe:animate-ping motion-reduce:hidden",
        colorClasses,
      ]}
    ></span>
  {/if}
  <span
    class={["relative inline-flex size-6 rounded-full ring-4 ring-(--ring-inner) shadow-md", colorClasses]}
    title={labels[status]()}
  ></span>
</div>
