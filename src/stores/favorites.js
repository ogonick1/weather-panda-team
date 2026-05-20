import { defineStore } from 'pinia'
import { getSavedFavorites, saveFavorites } from '../utils/storage'

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    list: getSavedFavorites(),
  }),
  actions: {
    hasCity(lat, lon) {
      return this.list.some((item) => item.lat === lat && item.lon === lon)
    },
    addCity(city) {
      if (this.hasCity(city.lat, city.lon)) {
        return { ok: true, status: 'exists' }
      }

      if (this.list.length >= 5) {
        return { ok: false, status: 'limit' }
      }

      this.list.push(city)
      saveFavorites(this.list)
      return { ok: true, status: 'added' }
    },
    removeCity(lat, lon) {
      this.list = this.list.filter((item) => item.lat !== lat || item.lon !== lon)
      saveFavorites(this.list)
    },
    toggleCity(city) {
      if (this.hasCity(city.lat, city.lon)) {
        this.removeCity(city.lat, city.lon)
        return { ok: true, status: 'removed' }
      }

      return this.addCity(city)
    },
  },
})
