const API_URL = 'https://api.openweathermap.org'
const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY

function makeUrl(path, params = {}) {
  const url = new URL(path, API_URL)
  const lang = localStorage.getItem('weather-lang') || 'uk'

  Object.entries({
    appid: API_KEY,
    units: 'metric',
    lang,
    ...params,
  }).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })

  return url.toString()
}

async function request(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Request failed')
  }

  return response.json()
}

export async function searchCities(query) {
  if (!API_KEY) {
    throw new Error('Missing API key')
  }

  const list = await request(
    makeUrl('/geo/1.0/direct', {
      q: query,
      limit: 5,
    }),
  )

  return list.filter((item) => item.country !== 'RU')
}

export async function getCurrentWeather(lat, lon) {
  return request(makeUrl('/data/2.5/weather', { lat, lon }))
}

export async function getForecast(lat, lon) {
  return request(makeUrl('/data/2.5/forecast', { lat, lon }))
}

export async function getWeatherPack(lat, lon) {
  const [current, forecast] = await Promise.all([
    getCurrentWeather(lat, lon),
    getForecast(lat, lon),
  ])

  return { current, forecast }
}
