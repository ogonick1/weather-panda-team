import { createRouter, createWebHashHistory } from 'vue-router'
import FavoritesPage from '../pages/FavoritesPage.vue'
import WeatherPage from '../pages/WeatherPage.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'weather',
      component: WeatherPage,
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: FavoritesPage,
    },
  ],
})

export default router
