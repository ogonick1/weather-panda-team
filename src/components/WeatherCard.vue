<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getCardInfo, getCityLine, getWeekItems } from '../utils/weather'

const props = defineProps({
  city: Object,
  current: Object,
  forecast: Object,
  mode: String,
  part: {
    type: String,
    default: 'day',
  },
})

const { t, locale } = useI18n()

const card = computed(() =>
  getCardInfo(props.current, props.forecast, props.mode, locale.value, props.part),
)
const cityLine = computed(() => getCityLine(props.city))
const weekItems = computed(() => getWeekItems(props.forecast, locale.value, props.part))
const iconUrl = computed(() =>
  card.value?.icon ? `https://openweathermap.org/img/wn/${card.value.icon}@2x.png` : '',
)

function getIconUrl(icon) {
  return icon ? `https://openweathermap.org/img/wn/${icon}.png` : ''
}
</script>

<template>
  <div v-if="mode === 'week' && weekItems.length" class="card week-card">
    <div class="card-head">
      <div class="card-title-wrap">
        <p class="city-line">{{ cityLine }}</p>
        <p class="state-line">{{ t('weather.week') }}</p>
      </div>
    </div>

    <div class="week-grid">
      <article v-for="item in weekItems" :key="item.label" class="day-card">
        <p class="day-label">{{ item.label }}</p>
        <img v-if="item.icon" class="day-icon" :src="getIconUrl(item.icon)" alt="" />
        <p class="day-temp">{{ item.temp }}°C</p>
        <p class="day-range">{{ item.tempMin }}° / {{ item.tempMax }}°</p>
        <p class="day-text">{{ item.text }}</p>
      </article>
    </div>
  </div>

  <div v-else-if="card" class="card">
    <div class="card-head">
      <div class="card-title-wrap">
        <p class="city-line">{{ cityLine }}</p>
        <p class="state-line">{{ card.text }}</p>
      </div>
    </div>

    <div class="temp-row">
      <div class="temp-wrap">
        <p class="temp">{{ card.temp }}°C</p>
        <p class="range">{{ card.tempMin }}° / {{ card.tempMax }}°</p>
      </div>

      <img v-if="iconUrl" class="icon" :src="iconUrl" alt="" />
    </div>

    <div class="details">
      <p>{{ t('common.feelsLike') }}: {{ card.feelsLike }}°C</p>
      <p>{{ t('common.humidity') }}: {{ card.humidity }}%</p>
      <p>{{ t('common.wind') }}: {{ card.wind }} m/s</p>
      <p>{{ t('common.pressure') }}: {{ card.pressure }} hPa</p>
    </div>
  </div>
</template>

<style scoped>
.card {
  border: 1px solid var(--border-main);
  border-radius: 24px;
  padding: 20px;
  background: var(--panel-main);
  box-shadow: var(--shadow-soft);
  overflow: hidden;
  min-width: 0;
}

.card-head,
.temp-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;
}

.card-title-wrap,
.temp-wrap {
  min-width: 0;
}

.city-line {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 700;
}

.state-line {
  margin: 0;
  color: var(--text-muted);
  text-transform: capitalize;
}

.temp-row {
  align-items: center;
  margin-top: 18px;
}

.temp {
  margin: 0;
  font-size: 52px;
  font-weight: 700;
  line-height: 1;
}

.range {
  margin: 8px 0 0;
  color: var(--text-muted);
}

.icon {
  width: 86px;
  height: 86px;
  flex-shrink: 0;
}

.details {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  color: var(--text-muted);
  min-width: 0;
}

.details p {
  margin: 0;
  min-width: 0;
}

.week-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
  min-width: 0;
}

.day-card {
  border: 1px solid var(--border-main);
  border-radius: 18px;
  padding: 14px 12px;
  background: var(--panel-soft);
  text-align: center;
  min-width: 0;
}

.day-label,
.day-temp,
.day-range,
.day-text {
  margin: 0;
}

.day-label {
  font-weight: 700;
}

.day-icon {
  width: 48px;
  height: 48px;
  margin: 6px auto;
}

.day-temp {
  font-size: 24px;
  font-weight: 700;
}

.day-range,
.day-text {
  margin-top: 6px;
  color: var(--text-muted);
}

.day-text {
  text-transform: capitalize;
  font-size: 14px;
}

@media (max-width: 760px) {
  .card {
    padding: 16px;
  }
  .card-head,
  .temp-row,
  .details {
    display: grid;
    grid-template-columns: 1fr;
  }

  .temp {
    font-size: 44px;
  }

  .week-grid {
    grid-template-columns: 1fr;
  }
}
</style>
