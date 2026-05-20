<script setup>
import { computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import WeatherBlock from '../components/WeatherBlock.vue'
import { useAppStore } from '../stores/app'
import { useFavoritesStore } from '../stores/favorites'
import { useWeatherStore } from '../stores/weather'

const weatherStore = useWeatherStore()
const favoritesStore = useFavoritesStore()
const appStore = useAppStore()
const { t, locale } = useI18n()

onMounted(() => {
  weatherStore.tryDetectFirstCity()
})

watch(
  () => locale.value,
  () => {
    weatherStore.blocks.forEach((block) => {
      if (block.lat != null && block.lon != null) {
        weatherStore.loadCity(block.id, {
          name: block.city?.name || '',
          state: block.city?.state || '',
          country: block.city?.country || '',
          lat: block.lat,
          lon: block.lon,
        })
      }
    })
  },
)

const blocks = computed(() => weatherStore.blocks)

function addBlock() {
  const ok = weatherStore.addBlock()
  if (!ok) {
    appStore.showInfo(t('weather.blockLimitTitle'), t('weather.blockLimitText'))
  }
}

function askRemoveBlock(block) {
  appStore.showConfirm(t('weather.removeBlockTitle'), t('weather.removeBlockText'), () => {
    weatherStore.removeBlock(block.id)
  })
}

function toggleFavorite(block) {
  if (!block.city) {
    return
  }

  if (favoritesStore.hasCity(block.lat, block.lon)) {
    appStore.showConfirm(t('weather.removeBlockTitle'), t('favorites.remove'), () => {
      favoritesStore.removeCity(block.lat, block.lon)
    })
    return
  }

  const result = favoritesStore.toggleCity({
    name: block.city.name,
    state: block.city.state,
    country: block.city.country,
    lat: block.lat,
    lon: block.lon,
  })

  if (!result.ok && result.status === 'limit') {
    appStore.showInfo(t('favorites.limitTitle'), t('favorites.limitText'))
  }
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h2>{{ t('nav.weather') }}</h2>
        <p>{{ t('app.subtitle') }}</p>
      </div>
    </div>

    <div class="blocks">
      <WeatherBlock
        v-for="block in blocks"
        :key="block.id"
        :block="block"
        :favorite="favoritesStore.hasCity(block.lat, block.lon)"
        :favorite-text="
          favoritesStore.hasCity(block.lat, block.lon) ? t('favorites.remove') : t('favorites.add')
        "
        :show-delete="blocks.length > 1"
        @pick-city="weatherStore.loadCity(block.id, $event)"
        @change-mode="weatherStore.setMode(block.id, $event)"
        @delete-block="askRemoveBlock(block)"
        @toggle-favorite="toggleFavorite(block)"
      />
    </div>

    <div class="add-row">
      <button class="add-btn" @click="addBlock">{{ t('weather.addBlock') }}</button>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-bottom: 10px;
}

.page-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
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

.add-btn {
  border: 1px solid transparent;
  background: var(--accent-strong);
  color: #fff;
  padding: 14px 18px;
  border-radius: 16px;
  cursor: pointer;
  font-weight: 600;
}

.blocks {
  display: grid;
  gap: 18px;
}

.add-row {
  margin-top: 18px;
}

@media (max-width: 760px) {
  .page-head {
    grid-template-columns: 1fr;
    display: grid;
  }
}
</style>
