<script lang="ts">
  import './styles.scss';
  import { Router, Route } from 'svelte-routing';
  import Home from './Home.svelte';
  import Products from './products/Products.svelte';
  import Discounts from './Discounts.svelte';

  import { BASE } from './config';
  import { HeaderBar, NavBar, PageNotFound, Redirect } from './components';

  let { url = '' }: { url?: string } = $props();
</script>

<HeaderBar />
<div class="section columns">
  <Router {url} basepath={BASE}>
    <NavBar />
    <main class="column">
      <div>
        <Route path="/">
          <Redirect path="/home" />
        </Route>
        <!-- Nest the page inside each Route. svelte-routing's `component` prop
             calls a Svelte 5 component as a plain function, which renders nothing. -->
        <Route path="/home"><Home /></Route>
        <Route path="/products"><Products /></Route>
        <Route path="/discounts"><Discounts /></Route>
        <Route><PageNotFound /></Route>
      </div>
    </main>
  </Router>
</div>
