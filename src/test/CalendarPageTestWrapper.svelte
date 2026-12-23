<script lang="ts">
  import { QueryClient, QueryClientProvider } from "@tanstack/svelte-query";
  import Page from "../routes/calendar/+page.svelte";

  const { today = "2026-11-10" }: { today?: string } = $props();

  // A fresh client per render so no test sees another's cached slots.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
</script>

<QueryClientProvider client={queryClient}>
  <Page data={{ today }} />
</QueryClientProvider>
