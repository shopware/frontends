<script setup lang="ts">
const { count: cartCount, subtotal } = useCart();
const { count: wishlistCount } = useWishlist();
const { isLoggedIn } = useUser();
const { getFormattedPrice } = usePrice();
const { removeAll: dismissNotifications } = useNotifications();
const sideMenuController = useSideMenuModal();
const {
  isOpen: miniCartOpen,
  open: openMiniCart,
  close: closeMiniCart,
} = useMiniCartModal();

const { t } = useI18n();
const cartLabel = computed(() =>
  cartCount.value
    ? `${t("layout.header.cart")}: ${cartCount.value} · ${getFormattedPrice(subtotal.value)}`
    : t("layout.header.cart"),
);
const wishlistLabel = computed(() =>
  wishlistCount.value && isLoggedIn.value
    ? `${t("wishlist.header")}: ${wishlistCount.value}`
    : t("wishlist.header"),
);

const route = useRoute();
const { push } = useRouter();
const localePath = useLocalePath();
const { formatLink } = useInternationalization(localePath);

const currentMenuPosition = shallowRef<string>();
const searchText = shallowRef("");
const accountMenuActive = shallowRef(false);

function toggleMiniCart() {
  if (miniCartOpen.value) {
    closeMiniCart();
    return;
  }
  dismissNotifications();
  openMiniCart();
}

function handleAccountClick() {
  if (isLoggedIn.value) {
    accountMenuActive.value = !accountMenuActive.value;
    return;
  }
  push(
    `${formatLink("/account/login")}?redirect=${encodeURIComponent(route.fullPath)}`,
  );
}

watch(
  () => route.path,
  () => {
    accountMenuActive.value = false;
  },
);
</script>

<template>
  <div data-b2b-header>
    <div class="bg-ink text-white">
      <div
        class="b2b-container relative z-30 flex flex-wrap items-center gap-x-2 gap-y-3 py-3 lg:gap-x-10"
      >
        <NuxtLink :to="formatLink('/')" class="shrink-0">
          <img class="h-9 lg:h-14" src="/logo-white.svg" alt="logo" />
        </NuxtLink>

        <LayoutHeaderSearch
          v-model="searchText"
          class="header-search relative text-ink"
        />

        <div class="ml-auto flex items-center lg:ml-0 lg:gap-2">
          <div class="relative">
            <button
              type="button"
              class="header-action"
              data-testid="header-account-button"
              :data-logged-in="isLoggedIn"
              :aria-label="$t('layout.header.myAccount')"
              :aria-expanded="isLoggedIn ? accountMenuActive : undefined"
              @click="handleAccountClick"
            >
              <Icon size="1.3rem" name="shopware:user" />
              <span class="max-xl:hidden">{{ $t("b2b.header.account") }}</span>
            </button>
            <ClientOnly>
              <LayoutAccountMenu
                v-if="accountMenuActive && isLoggedIn"
                class="absolute right-0 top-full mt-2 text-ink"
                @closeAccountMenu="accountMenuActive = false"
              />
            </ClientOnly>
          </div>

          <NuxtLink
            class="header-action"
            data-testid="header-wishlist-button"
            :to="formatLink('/wishlist')"
            :aria-label="wishlistLabel"
          >
            <Icon size="1.3rem" name="shopware:heart" />
            <span class="max-xl:hidden">{{ $t("b2b.header.wishlist") }}</span>
            <ClientOnly>
              <span
                v-if="wishlistCount > 0 && isLoggedIn"
                class="rounded-full bg-white px-1.5 text-xs font-bold text-ink"
                >{{ wishlistCount }}</span
              >
            </ClientOnly>
          </NuxtLink>

          <button
            type="button"
            class="flex min-h-11 items-center gap-2 rounded bg-signal px-3 font-semibold text-ink transition-colors hover:bg-white"
            data-testid="header-mini-cart-button"
            :aria-label="cartLabel"
            :aria-expanded="miniCartOpen && cartCount > 0"
            @click="toggleMiniCart"
          >
            <Icon size="1.3rem" name="shopware:shopping-cart" />
            <ClientOnly>
              <span v-if="cartCount > 0" class="tabular-nums">
                {{ cartCount
                }}<span class="max-sm:hidden">
                  · {{ getFormattedPrice(subtotal) }}</span
                >
              </span>
              <span v-else class="max-sm:hidden">{{
                $t("b2b.header.cart")
              }}</span>
              <template #fallback>
                <span class="max-sm:hidden">{{ $t("b2b.header.cart") }}</span>
              </template>
            </ClientOnly>
          </button>

          <button
            type="button"
            class="header-action header-menu"
            :aria-label="$t('layout.ariaLabels.mainNavigation')"
            @click="sideMenuController.open"
          >
            <Icon size="1.3rem" name="shopware:menu" />
          </button>
        </div>

        <ClientOnly>
          <LayoutMiniCart
            v-if="miniCartOpen && cartCount > 0"
            class="absolute right-0 top-full text-ink"
            @closeMiniCart="closeMiniCart"
          />
        </ClientOnly>
      </div>
    </div>

    <div
      class="relative border-b border-outline-outline-variant bg-white max-lg:hidden"
      @mouseleave="currentMenuPosition = undefined"
    >
      <LayoutHeaderTopNavigation
        v-model:current-menu-position="currentMenuPosition"
        class="header-navigation b2b-container"
      />
      <ClientOnly>
        <div class="absolute z-10 w-full bg-white shadow-lg">
          <LayoutHeaderTopNavigationSubcategories
            class="b2b-container"
            :current-menu-position="currentMenuPosition"
          />
        </div>
      </ClientOnly>
    </div>
    <ClientOnly>
      <LayoutSideMenu />
    </ClientOnly>
  </div>
</template>

<style scoped>
.header-action {
  display: inline-flex;
  min-height: 2.75rem;
  min-width: 2.5rem;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding-inline: 0.375rem;
  border-radius: 0.25rem;
  background: transparent;
  font-weight: 600;
}

.header-search {
  order: 1;
  width: 100%;
}

@media (min-width: 1024px) {
  .header-search {
    order: 0;
    width: auto;
    flex: 1;
  }

  .header-menu {
    display: none;
  }
}

.header-action:hover {
  background: rgb(255 255 255 / 0.12);
}

.header-action:focus-visible {
  outline: 2px solid #ffc21a;
  outline-offset: 2px;
}

.header-search :deep(:focus-within) {
  outline-color: #ffc21a;
}

.header-navigation :deep(a) {
  display: block;
  padding-block: 0.875rem;
  font-weight: 600;
}

.header-navigation :deep(li) {
  border-bottom-width: 3px;
}

.header-navigation :deep(li:hover) {
  border-color: #ffc21a;
}

.header-navigation :deep(li:has(.router-link-active)) {
  border-color: #0b1d36;
}
</style>
