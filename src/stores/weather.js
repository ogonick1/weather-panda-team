import { defineStore } from 'pinia'
import { getCityByIp } from '../services/ipApi'
import { getWeatherPack } from '../services/weatherApi'

let nextId = 1

function makeBlock() {
  nextId += 1
  return {
    id: nextId,
    city: null,
    lat: null,
    lon: null,
    current: null,
    forecast: null,
    mode: 'day',
    isLoading: false,
    error: '',
    isAuto: false,
  }
}

export const useWeatherStore = defineStore('weather', {
  state: () => ({
    blocks: [
      {
        id: 1,
        city: null,
        lat: null,
        lon: null,
        current: null,
        forecast: null,
        mode: 'day',
        isLoading: false,
        error: '',
        isAuto: true,
      },
    ],
    autoStarted: false,
  }),
  actions: {
    addBlock() {
      if (this.blocks.length >= 5) {
        return false
      }

      this.blocks.push(makeBlock())
      return true
    },
    removeBlock(id) {
      if (this.blocks.length === 1) {
        return
      }

      this.blocks = this.blocks.filter((item) => item.id !== id)
    },
    setMode(id, mode) {
      const block = this.blocks.find((item) => item.id === id)
      if (block) {
        block.mode = mode
      }
    },
    async loadCity(blockId, city) {
      const block = this.blocks.find((item) => item.id === blockId)
      if (!block) {
        return
      }

      block.isLoading = true
      block.error = ''

      try {
        const data = await getWeatherPack(city.lat, city.lon)
        block.city = {
          name: city.name,
          state: city.state || '',
          country: city.country || '',
        }
        block.lat = city.lat
        block.lon = city.lon
        block.current = data.current
        block.forecast = data.forecast
      } catch (error) {
        block.error = error.message || 'Load error'
      } finally {
        block.isLoading = false
        block.isAuto = false
      }
    },
    async tryDetectFirstCity() {
      if (this.autoStarted) {
        return
      }

      this.autoStarted = true
      const block = this.blocks[0]
      block.isLoading = true

      try {
        const city = await getCityByIp()
        await this.loadCity(block.id, city)
      } catch {
        block.isLoading = false
        block.isAuto = false
      }
    },
  },
})
