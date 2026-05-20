<script setup>
import { computed, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ConfirmModal from './components/ConfirmModal.vue'
import InfoModal from './components/InfoModal.vue'
import { useAppStore } from './stores/app'

const appStore = useAppStore()
const route = useRoute()
const { t, locale } = useI18n()
const logoWhite = `${import.meta.env.BASE_URL}logo-white.png`

watch(
  () => appStore.lang,
  (lang) => {
    locale.value = lang
  },
  { immediate: true },
)

const currentTheme = computed(() => `theme-${appStore.theme}`)
const themeTitle = computed(() =>
  appStore.theme === 'dark' ? t('theme.light') : t('theme.dark'),
)
</script>

<template>
  <div class="app-shell" :class="currentTheme">
    <div class="app-bg"></div>

    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">
          <img class="brand-logo" :src="logoWhite" alt="Logo" />
        </div>
        <div>
          <h1>{{ t('app.title') }}</h1>
          <p>{{ t('app.subtitle') }}</p>
        </div>
      </div>

      <div class="topbar-actions">
        <div class="switchers">
          <div class="nav mini-nav">
            <button class="nav-link action-link" :class="{ active: appStore.lang === 'uk' }" @click="appStore.setLang('uk')">
              UA
            </button>
            <button class="nav-link action-link" :class="{ active: appStore.lang === 'en' }" @click="appStore.setLang('en')">
              EN
            </button>
          </div>

          <button class="theme-toggle" :title="themeTitle" @click="appStore.toggleTheme()">
            <svg
              v-if="appStore.theme === 'dark'"
              class="theme-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.8" />
              <path
                d="M12 2.5V5M12 19V21.5M21.5 12H19M5 12H2.5M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7M18.7 18.7L16.9 16.9M7.1 7.1L5.3 5.3"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>

            <svg
              v-else
              class="theme-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18.5 14.6A8 8 0 0 1 9.4 5.5a8.5 8.5 0 1 0 9.1 9.1Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>

        <nav class="nav">
          <RouterLink class="nav-link" :class="{ active: route.name === 'weather' }" to="/">
            {{ t('nav.weather') }}
          </RouterLink>
          <RouterLink
            class="nav-link"
            :class="{ active: route.name === 'favorites' }"
            to="/favorites"
          >
            {{ t('nav.favorites') }}
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="page-wrap">
      <RouterView />
    </main>

    <ConfirmModal
      :is-open="appStore.confirmModal.open"
      :title="appStore.confirmModal.title"
      :text="appStore.confirmModal.text"
      @cancel="appStore.closeConfirm()"
      @confirm="appStore.runConfirm()"
    />

    <InfoModal
      :is-open="appStore.infoModal.open"
      :title="appStore.infoModal.title"
      :text="appStore.infoModal.text"
      @close="appStore.closeInfo()"
    />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  color: var(--text-main);
  background: var(--bg-main);
  position: relative;
}

.app-bg {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at top left, var(--bg-accent-soft), transparent 32%),
    radial-gradient(circle at bottom right, var(--bg-accent-soft-2), transparent 34%),
    var(--bg-main);
  z-index: 0;
}

.topbar,
.page-wrap {
  position: relative;
  z-index: 1;
}

.topbar {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 28px 24px 18px;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: flex-start;
  box-sizing: border-box;
}

.brand {
  display: flex;
  gap: 14px;
  align-items: center;
  min-width: 0;
}

.brand-mark {
  width: 52px;
  height: 52px;
  margin: 0;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: var(--panel-soft);
  border: 1px solid var(--border-main);
  box-shadow: var(--shadow-soft);
  overflow: hidden;
  flex-shrink: 0;
}

.brand-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.brand h1 {
  margin: 0 0 4px;
  font-size: 32px;
  line-height: 1;
}

.brand p {
  margin: 0;
  color: var(--text-muted);
}

.topbar-actions {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-end;
  min-width: 0;
}

.nav {
  display: flex;
  gap: 10px;
  padding: 6px;
  border-radius: 18px;
  background: var(--panel-main);
  border: 1px solid var(--border-main);
  box-shadow: var(--shadow-soft);
}

.nav-link {
  padding: 10px 16px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--text-muted);
  font-weight: 600;
}

.nav-link.active {
  color: var(--accent-strong);
  background: var(--panel-soft);
}

.switchers {
  display: flex;
  gap: 10px;
  align-items: center;
}

.mini-nav {
  gap: 6px;
  padding: 4px;
}

.action-link {
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
}

.action-link:not(.active) {
  color: var(--text-muted);
}

.theme-toggle {
  width: 48px;
  height: 48px;
  border: 1px solid var(--border-main);
  border-radius: 16px;
  background: var(--panel-main);
  color: var(--accent-strong);
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.theme-icon {
  width: 22px;
  height: 22px;
}

.page-wrap {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 0 24px 32px;
  box-sizing: border-box;
}

@media (max-width: 760px) {
  .topbar {
    padding: 20px 16px 12px;
    flex-direction: column;
    align-items: stretch;
  }

  .topbar-actions {
    align-items: stretch;
  }

  .nav,
  .switchers {
    width: 100%;
    min-width: 0;
  }

  .switchers {
    justify-content: space-between;
  }

  .nav-link,
  .action-link {
    flex: 1 1 0;
    text-align: center;
  }

  .theme-toggle {
    width: 48px;
    min-width: 48px;
  }

  .page-wrap {
    padding: 0 16px 24px;
  }

  .brand h1 {
    font-size: 28px;
  }
}
</style>
