<script lang="ts">
	import { QueryClientProvider, type QueryClient } from "@tanstack/svelte-query";
	import Page from "../routes/+page.svelte";

	// The home page with a QueryClient the spec controls (cache state, timing).
	let { queryClient }: { queryClient: QueryClient } = $props();
</script>

<QueryClientProvider client={queryClient}>
	<Page />
</QueryClientProvider>
