<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CityAutocomplete from './CityAutocomplete.vue'
import TempChart from './TempChart.vue'
import WeatherCard from './WeatherCard.vue'

const props = defineProps({
  block: {
    type: Object,
    required: true,
  },
  readonly: Boolean,
  favorite: Boolean,
  favoriteText: {
    type: String,
    default: '',
  },
  showDelete: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['pick-city', 'change-mode', 'delete-block', 'toggle-favorite'])

const { t, locale } = useI18n()
const text = ref('')
const part = ref('day')

const partText = computed(() => ({
  day: locale.value === 'uk' ? 'День' : 'Day',
  night: locale.value === 'uk' ? 'Ніч' : 'Night',
}))

watch(
  () => props.block.city,
  (city) => {
    if (city) {
      text.value = [city.name, city.state, city.country].filter(Boolean).join(', ')
    }
  },
  { immediate: true },
)

const canShowData = computed(() => props.block.current && props.block.forecast)
</script>

<template>
  <section class="weather-block">
    <div class="block-top">
      <div class="input-wrap">
        <p v-if="readonly" class="readonly-city">{{ text }}</p>
        <CityAutocomplete v-else v-model="text" @pick="emit('pick-city', $event)" />
      </div>

      <div class="top-buttons">
        <button v-if="favoriteText" class="fav-btn" :class="{ active: favorite }" @click="emit('toggle-favorite')">
          {{ favoriteText }}
        </button>
        <button v-if="showDelete" class="delete-btn" @click="emit('delete-block')">x</button>
      </div>
    </div>

    <p v-if="block.isAuto && block.isLoading" class="block-sub">{{ t('weather.ipLoading') }}</p>

    <div class="mode-row">
      <div class="mode-switch">
        <button :class="{ active: block.mode === 'day' }" @click="emit('change-mode', 'day')">
          {{ t('weather.day') }}
        </button>
        <button :class="{ active: block.mode === 'week' }" @click="emit('change-mode', 'week')">
          {{ t('weather.week') }}
        </button>
      </div>

      <div class="mode-switch">
        <button :class="{ active: part === 'day' }" @click="part = 'day'">
          {{ partText.day }}
        </button>
        <button :class="{ active: part === 'night' }" @click="part = 'night'">
          {{ partText.night }}
        </button>
      </div>
    </div>

    <div v-if="block.isLoading" class="state-box">
      <div class="loader"></div>
      <p>{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="block.error" class="state-box error-box">
      <p>{{ t('weather.loadError') }}</p>
    </div>

    <div v-else-if="canShowData" class="content-stack">
      <WeatherCard
        :city="block.city"
        :current="block.current"
        :forecast="block.forecast"
        :mode="block.mode"
        :part="part"
      />
      <TempChart :current="block.current" :forecast="block.forecast" :mode="block.mode" />
    </div>

    <div v-else class="state-box">
      <p class="empty-title">{{ t('weather.emptyTitle') }}</p>
      <p>{{ t('weather.emptyText') }}</p>
    </div>
  </section>
</template>

<style scoped>
.weather-block {
  padding: 20px;
  border: 1px solid var(--border-main);
  border-radius: 28px;
  background: var(--panel-main);
  box-shadow: var(--shadow-soft);
}

.block-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.input-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.readonly-city {
  margin: 0;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--border-main);
  background: var(--panel-soft);
  font-weight: 600;
}

.block-sub {
  margin: 12px 0 0;
  color: var(--text-muted);
}

.top-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
}

.fav-btn,
.delete-btn {
  border: 1px solid var(--border-main);
  cursor: pointer;
  border-radius: 12px;
  padding: 10px 14px;
  background: var(--panel-soft);
  color: var(--text-main);
}

.fav-btn.active {
  border-color: var(--accent-strong);
  color: var(--accent-strong);
}

.delete-btn {
  width: 40px;
  height: 44px;
  padding: 0;
  background: rgba(200, 77, 77, 0.1);
  color: #c84d4d;
  font-size: 22px;
  line-height: 1;
}

.mode-row {
  margin-top: 18px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.mode-switch {
  display: inline-flex;
  padding: 4px;
  border-radius: 14px;
  background: var(--panel-soft);
}

.mode-switch button {
  border: 0;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 10px;
}

.mode-switch button.active {
  background: var(--panel-main);
  color: var(--accent-strong);
}

.content-stack {
  margin-top: 18px;
  display: grid;
  gap: 18px;
}

.state-box {
  margin-top: 18px;
  min-height: 190px;
  border-radius: 20px;
  border: 1px dashed var(--border-main);
  display: grid;
  place-items: center;
  text-align: center;
  padding: 20px;
  color: var(--text-muted);
}

.empty-title {
  margin: 0 0 8px;
  font-size: 20px;
  color: var(--text-main);
}

.loader {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid rgba(61, 124, 240, 0.18);
  border-top-color: #3d7cf0;
  animation: spin 0.9s linear infinite;
}

.error-box {
  color: #c84d4d;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 760px) {
  .weather-block{
    padding: 16px;
  }
  .block-top,
  .content-stack {
    grid-template-columns: 1fr;
    display: grid;
  }

  .top-buttons {
    width: 100%;
    display: flex;
    align-items: stretch;
  }

  .fav-btn {
    flex: 1 1 auto;
  }

  .delete-btn {
    width: 48px;
    min-width: 48px;
    height: 44px;
  }

  .mode-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }

  .mode-switch {
    max-width: 100%;
  }
}
</style>
