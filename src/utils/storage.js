const FAVORITES_KEY = 'weather-favorites'
const LANG_KEY = 'weather-lang'
const THEME_KEY = 'weather-theme'

export function getSavedFavorites() {
  try {
    const data = localStorage.getItem(FAVORITES_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveFavorites(list) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(list))
}

export function getSavedLang() {
  return localStorage.getItem(LANG_KEY) || 'uk'
}

export function saveLang(lang) {
  localStorage.setItem(LANG_KEY, lang)
}

export function getSavedTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark'
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme)
}
