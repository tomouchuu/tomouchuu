<script lang="ts">
	import { QueryClient } from "@tanstack/svelte-query";
	import Layout from "../routes/+layout.svelte";

	const queryClient = new QueryClient();
</script>

<Layout data={{ queryClient }}>
	<div data-testid="test-child">Test Child Content</div>
</Layout>

