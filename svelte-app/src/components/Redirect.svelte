<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { navigate } from 'svelte-routing';
  import { appPath } from '../config';
  let { path }: { path: string } = $props();
  // Wait a tick so the Router is listening before the address changes.
  onMount(async () => {
    await tick();
    navigate(appPath(path), { replace: true });
  });
</script>
