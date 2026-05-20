<script setup>
import { computed, onMounted, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import WeatherBlock from '../components/WeatherBlock.vue'
import { getWeatherPack } from '../services/weatherApi'
import { useAppStore } from '../stores/app'
import { useFavoritesStore } from '../stores/favorites'

const favoritesStore = useFavoritesStore()
const appStore = useAppStore()
const { t, locale } = useI18n()

const items = reactive([])
const pageState = reactive({
  isLoading: false,
})

const favoriteList = computed(() => favoritesStore.list)

function makeView(item, data = {}) {
  return {
    id: `${item.lat}-${item.lon}`,
    city: {
      name: item.name,
      state: item.state,
      country: item.country,
    },
    lat: item.lat,
    lon: item.lon,
    current: data.current || null,
    forecast: data.forecast || null,
    mode: 'day',
    isLoading: false,
    error: '',
  }
}

async function loadFavorites() {
  items.splice(0, items.length)

  if (!favoriteList.value.length) {
    return
  }

  pageState.isLoading = true
  items.push(...favoriteList.value.map((item) => makeView(item)))

  await Promise.all(
    items.map(async (item) => {
      item.isLoading = true
      item.error = ''

      try {
        const data = await getWeatherPack(item.lat, item.lon)
        item.current = data.current
        item.forecast = data.forecast
      } catch (error) {
        item.error = error.message || t('favorites.loadError')
      } finally {
        item.isLoading = false
      }
    }),
  )

  pageState.isLoading = false
}

function removeFavorite(item) {
  appStore.showConfirm(t('weather.removeBlockTitle'), t('favorites.remove'), () => {
    favoritesStore.removeCity(item.lat, item.lon)
    const index = items.findIndex((view) => view.id === item.id)
    if (index >= 0) {
      items.splice(index, 1)
    }
  })
}

function setMode(item, mode) {
  item.mode = mode
}

watch(
  () => locale.value,
  () => {
    loadFavorites()
  },
)

watch(
  favoriteList,
  () => {
    loadFavorites()
  },
  { deep: true },
)

onMounted(loadFavorites)
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h2>{{ t('favorites.title') }}</h2>
        <p>{{ t('favorites.subtitle') }}</p>
      </div>
    </div>

    <div v-if="pageState.isLoading && favoriteList.length" class="top-loader">
      <div class="loader"></div>
      <p>{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="!favoriteList.length" class="empty-box">
      <p class="empty-title">{{ t('favorites.emptyTitle') }}</p>
      <p>{{ t('favorites.emptyText') }}</p>
    </div>

    <div v-else class="blocks">
      <WeatherBlock
        v-for="item in items"
        :key="item.id"
        :block="item"
        :favorite="true"
        :favorite-text="t('favorites.remove')"
        :readonly="true"
        :show-delete="false"
        @change-mode="setMode(item, $event)"
        @toggle-favorite="removeFavorite(item)"
      />
    </div>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}

.page-head h2 {
  margin: 0 0 6px;
  font-size: 28px;
}

.page-head p {
  margin: 0;
  color: var(--text-muted);
}

.blocks {
  display: grid;
  gap: 18px;
}

.empty-box,
.top-loader {
  border: 1px dashed var(--border-main);
  border-radius: 24px;
  min-height: 220px;
  display: grid;
  place-items: center;
  text-align: center;
  color: var(--text-muted);
  padding: 18px;
}

.empty-title {
  margin: 0 0 8px;
  color: var(--text-main);
  font-size: 22px;
}

.loader {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid rgba(61, 124, 240, 0.18);
  border-top-color: #3d7cf0;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
