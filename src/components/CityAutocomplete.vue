<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { searchCities } from '../services/weatherApi'
import { getCityLine } from '../utils/weather'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'pick'])

const { t } = useI18n()

const list = ref([])
const isLoading = ref(false)
const showList = ref(false)
const errorText = ref('')
const isTyping = ref(false)

let timer = null

watch(
  () => props.modelValue,
  (value) => {
    clearTimeout(timer)
    errorText.value = ''

    if (!isTyping.value) {
      list.value = []
      showList.value = false
      return
    }

    if (!value || value.trim().length < 2) {
      list.value = []
      showList.value = false
      return
    }

    timer = setTimeout(async () => {
      isLoading.value = true

      try {
        list.value = await searchCities(value.trim())
        showList.value = true
      } catch (error) {
        list.value = []
        errorText.value = error.message || t('weather.loadError')
        showList.value = true
      } finally {
        isLoading.value = false
      }
    }, 400)
  },
  { immediate: true },
)

function pickCity(city) {
  isTyping.value = false
  emit('pick', city)
  emit('update:modelValue', getCityLine(city))
  list.value = []
  showList.value = false
}

function onInput(event) {
  isTyping.value = true
  emit('update:modelValue', event.target.value)
}

function onFocus() {
  if (isTyping.value && (list.value.length || isLoading.value || errorText.value)) {
    showList.value = true
  }
}

function onBlur() {
  setTimeout(() => {
    showList.value = false
  }, 150)
}
</script>

<template>
  <div class="auto">
    <input
      class="city-input"
      :value="modelValue"
      type="text"
      :placeholder="t('weather.searchCity')"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
    />

    <div v-if="showList && (isLoading || list.length || errorText || modelValue.length > 1)" class="auto-list">
      <p v-if="isLoading" class="state-line">{{ t('common.loading') }}</p>
      <template v-else-if="list.length">
        <button
          v-for="item in list"
          :key="`${item.name}-${item.lat}-${item.lon}`"
          class="city-item"
          @click="pickCity(item)"
        >
          {{ getCityLine(item) }}
        </button>
      </template>
      <p v-else class="state-line">{{ errorText || t('weather.notFound') }}</p>
    </div>
  </div>
</template>

<style scoped>
.auto {
  position: relative;
}

.city-input {
  width: 100%;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--border-main);
  background: var(--panel-soft);
  color: var(--text-main);
}

.auto-list {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 5;
  background: var(--panel-main);
  border: 1px solid var(--border-main);
  border-radius: 16px;
  box-shadow: var(--shadow-soft);
  padding: 8px;
}

.city-item {
  width: 100%;
  text-align: left;
  padding: 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--text-main);
  cursor: pointer;
}

.city-item:hover {
  background: var(--panel-soft);
}

.state-line {
  margin: 0;
  padding: 12px;
  color: var(--text-muted);
}
</style>
