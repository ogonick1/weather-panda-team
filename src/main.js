import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import { useAppStore } from './stores/app'
import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

const appStore = useAppStore()
appStore.init()
i18n.global.locale.value = appStore.lang

app.use(router)
app.use(i18n)
app.mount('#app')
