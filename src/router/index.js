import { createRouter, createWebHistory } from 'vue-router'
import FavoritesPage from '../pages/FavoritesPage.vue'
import WeatherPage from '../pages/WeatherPage.vue'

const router = createRouter({
  history: createWebHistory(),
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
