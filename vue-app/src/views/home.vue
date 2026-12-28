<template>
  <div class="content-container">
    <div class="content-title-group">
      <h2 class="title">Shop at Home</h2>
      <p>
        Manage your shopping list! Become a preferred customer and gain access
        to discount codes, too.
      </p>
      <p>Log in to start enjoying your benefits</p>
      <br />
      <div class="button-group">
        <button class="button" type="button" aria-label="My List" tabindex="0">
          <router-link to="/products">
            <i class="fas fa-clipboard-list"></i>
            My List
          </router-link>
        </button>
        <button class="button" type="button" aria-label="My Discounts">
          <router-link to="/discounts">
            <i class="fas fa-money-bill-alt"></i>
            My Discounts
          </router-link>
        </button>
        <button class="button" type="button" aria-label="My Discounts">
          <a
            href="https://github.com/johnpapa/shopathome"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i class="fab fa-github"></i>
            Code in GitHub
          </a>
        </button>
      </div>
    </div>
  </div>
</template>
