import { defineStore } from 'pinia'
import { getSavedLang, getSavedTheme, saveLang, saveTheme } from '../utils/storage'

export const useAppStore = defineStore('app', {
  state: () => ({
    lang: 'uk',
    theme: 'dark',
    infoModal: {
      open: false,
      title: '',
      text: '',
    },
    confirmModal: {
      open: false,
      title: '',
      text: '',
      onConfirm: null,
    },
  }),
  actions: {
    init() {
      this.lang = getSavedLang()
      this.theme = getSavedTheme()
      this.applyTheme()
    },
    applyTheme() {
      document.body.dataset.theme = this.theme
    },
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      saveTheme(this.theme)
      this.applyTheme()
    },
    setTheme(theme) {
      this.theme = theme
      saveTheme(theme)
      this.applyTheme()
    },
    setLang(lang) {
      this.lang = lang
      saveLang(lang)
    },
    toggleLang() {
      this.setLang(this.lang === 'uk' ? 'en' : 'uk')
    },
    showInfo(title, text) {
      this.infoModal = { open: true, title, text }
    },
    closeInfo() {
      this.infoModal.open = false
    },
    showConfirm(title, text, onConfirm) {
      this.confirmModal = { open: true, title, text, onConfirm }
    },
    closeConfirm() {
      this.confirmModal.open = false
      this.confirmModal.onConfirm = null
    },
    runConfirm() {
      if (typeof this.confirmModal.onConfirm === 'function') {
        this.confirmModal.onConfirm()
      }
      this.closeConfirm()
    },
  },
})
