<script setup>
import {
  CategoryScale,
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { getChartInfo } from '../utils/weather'

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler)

const props = defineProps({
  current: Object,
  forecast: Object,
  mode: String,
})

const { t, locale } = useI18n()
const canvasRef = ref(null)
let chart = null

const chartData = computed(() =>
  getChartInfo(props.current, props.forecast, props.mode, locale.value),
)
const chartTitle = computed(() =>
  props.mode === 'week' ? t('weather.chartTitleWeek') : t('weather.chartTitleDay'),
)

function drawChart() {
  if (!canvasRef.value) {
    return
  }

  if (chart) {
    chart.destroy()
  }

  chart = new Chart(canvasRef.value, {
    type: 'line',
    data: {
      labels: chartData.value.labels,
      datasets: [
        {
          data: chartData.value.values,
          borderColor: '#3d7cf0',
          backgroundColor: 'rgba(61, 124, 240, 0.16)',
          fill: true,
          tension: 0.3,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: '#7a8194',
          },
        },
        y: {
          ticks: {
            color: '#7a8194',
            callback(value) {
              return `${value}°`
            },
          },
        },
      },
    },
  })
}

onMounted(drawChart)
watch(chartData, drawChart, { deep: true })
watch(
  () => props.mode,
  () => drawChart(),
)

onBeforeUnmount(() => {
  if (chart) {
    chart.destroy()
  }
})
</script>

<template>
  <div class="chart-box">
    <div class="chart-head">
      <p>{{ chartTitle }}</p>
    </div>
    <div class="chart-area">
      <canvas ref="canvasRef"></canvas>
    </div>
  </div>
</template>

<style scoped>
.chart-box {
  border: 1px solid var(--border-main);
  border-radius: 24px;
  padding: 20px;
  background: var(--panel-main);
  box-shadow: var(--shadow-soft);
  max-width: 100%;
  overflow-x: hidden;
}

.chart-head p {
  margin: 0 0 18px;
  font-size: 18px;
  font-weight: 700;
}

.chart-area {
  height: 280px;
}
</style>
