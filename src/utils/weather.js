export function getCityLine(city) {
  if (!city) {
    return ''
  }

  return [city.name, city.state, city.country].filter(Boolean).join(', ')
}

function toLocalDate(ts, offset = 0) {
  return new Date((ts + offset) * 1000)
}

function getDayKey(ts, offset = 0) {
  const date = toLocalDate(ts, offset)
  const year = date.getUTCFullYear()
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0')
  const day = `${date.getUTCDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getHourLabel(ts, offset = 0, lang = 'uk') {
  return new Intl.DateTimeFormat(lang, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(toLocalDate(ts, offset))
}

function getLocalHour(ts, offset = 0) {
  return toLocalDate(ts, offset).getUTCHours()
}

function getDayLabel(ts, offset = 0, lang = 'uk') {
  return new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(toLocalDate(ts, offset))
}

function mapItemToCard(item, fallbackText = '') {
  return {
    temp: Math.round(item.main.temp),
    text: item.weather?.[0]?.description || fallbackText,
    icon: item.weather?.[0]?.icon || '',
    tempMin: Math.round(item.main.temp_min),
    tempMax: Math.round(item.main.temp_max),
    humidity: item.main.humidity,
    wind: Math.round(item.wind.speed),
    feelsLike: Math.round(item.main.feels_like),
    pressure: item.main.pressure,
  }
}

function pickPartItem(items, part) {
  if (!items.length) {
    return null
  }

  const partItems = items.filter((item) => item.sys?.pod === (part === 'night' ? 'n' : 'd'))
  if (partItems.length) {
    return partItems[Math.floor(partItems.length / 2)]
  }

  return items[Math.floor(items.length / 2)]
}

function getTodayKey(current, forecast) {
  if (!current || !forecast?.city) {
    return ''
  }

  return getDayKey(current.dt, forecast.city.timezone || 0)
}

function getTodayForecastItems(current, forecast) {
  if (!current || !forecast?.list?.length) {
    return []
  }

  const currentKey = getTodayKey(current, forecast)
  const offset = forecast.city?.timezone || 0

  return forecast.list.filter((item) => getDayKey(item.dt, offset) === currentKey)
}

function getCurrentDayItems(current, forecast) {
  const items = getTodayForecastItems(current, forecast)
  const offset = forecast?.city?.timezone || 0

  return items.filter((item) => {
    const hour = getLocalHour(item.dt, offset)
    return hour >= 6 && hour <= 21
  })
}

function getCurrentNightItems(current, forecast) {
  if (!forecast?.list?.length) {
    return []
  }

  const todayKey = getTodayKey(current, forecast)
  const offset = forecast.city?.timezone || 0
  const todayDate = toLocalDate(current.dt, offset)
  const nextDate = new Date(todayDate)
  nextDate.setUTCDate(todayDate.getUTCDate() + 1)
  const nextKey = `${nextDate.getUTCFullYear()}-${`${nextDate.getUTCMonth() + 1}`.padStart(2, '0')}-${`${nextDate.getUTCDate()}`.padStart(2, '0')}`

  const possibleItems = forecast.list.filter((item) => {
    const key = getDayKey(item.dt, offset)
    return key === todayKey || key === nextKey
  })

  const startIndex = possibleItems.findIndex((item) => item.sys?.pod === 'n')
  if (startIndex === -1) {
    return []
  }

  const nightItems = []

  for (let index = startIndex; index < possibleItems.length; index += 1) {
    const item = possibleItems[index]

    if (item.sys?.pod !== 'n') {
      break
    }

    nightItems.push(item)
  }

  return nightItems
}

export function getHourlyItems(current, forecast, lang = 'uk', part = 'day') {
  const offset = forecast?.city?.timezone || 0
  const list =
    part === 'night' ? getCurrentNightItems(current, forecast) : getCurrentDayItems(current, forecast)

  return list.map((item) => ({
    label: getHourLabel(item.dt, offset, lang),
    temp: Math.round(item.main.temp),
    dt: item.dt,
  }))
}

export function getNext24HourItems(forecast, lang = 'uk') {
  if (!forecast?.list?.length) {
    return []
  }

  const offset = forecast.city?.timezone || 0

  return forecast.list.slice(0, 8).map((item) => ({
    label: getHourLabel(item.dt, offset, lang),
    temp: Math.round(item.main.temp),
    dt: item.dt,
  }))
}

export function getWeekItems(forecast, lang = 'uk', part = 'day') {
  if (!forecast?.list?.length) {
    return []
  }

  const offset = forecast.city?.timezone || 0
  const map = new Map()

  forecast.list.forEach((item) => {
    const key = getDayKey(item.dt, offset)
    if (!map.has(key)) {
      map.set(key, [])
    }
    map.get(key).push(item)
  })

  return Array.from(map.values())
    .slice(0, 5)
    .map((items) => {
      const avg = items.reduce((sum, item) => sum + item.main.temp, 0) / items.length
      const viewItem = pickPartItem(items, part) || items[0]

      return {
        label: getDayLabel(viewItem.dt, offset, lang),
        avgTemp: Math.round(avg),
        temp: Math.round(viewItem.main.temp),
        text: viewItem.weather?.[0]?.description || '',
        icon: viewItem.weather?.[0]?.icon || '',
        tempMin: Math.round(viewItem.main.temp_min),
        tempMax: Math.round(viewItem.main.temp_max),
        humidity: viewItem.main.humidity,
        wind: Math.round(viewItem.wind.speed),
        info: viewItem,
      }
    })
}

export function getCardInfo(current, forecast, mode, lang = 'uk', part = 'day') {
  if (!current) {
    return null
  }

  if (mode === 'week') {
    const days = getWeekItems(forecast, lang, part)
    const firstDay = days[0]
    if (!firstDay) {
      return null
    }

    return {
      temp: firstDay.temp,
      text: firstDay.text,
      icon: firstDay.icon,
      tempMin: firstDay.tempMin,
      tempMax: firstDay.tempMax,
      humidity: firstDay.humidity,
      wind: firstDay.wind,
      feelsLike: firstDay.temp,
      pressure: firstDay.info.main.pressure,
    }
  }

  if (part === 'night') {
    const nightItems = getCurrentNightItems(current, forecast)
    const nightItem = pickPartItem(nightItems, 'night') || pickPartItem(forecast?.list || [], 'night')
    if (nightItem) {
      return mapItemToCard(nightItem, current.weather?.[0]?.description || '')
    }
  }

  const dayItems = getCurrentDayItems(current, forecast)
  const dayItem = pickPartItem(dayItems, 'day')
  if (dayItem) {
    return mapItemToCard(dayItem, current.weather?.[0]?.description || '')
  }

  return {
    temp: Math.round(current.main.temp),
    text: current.weather?.[0]?.description || '',
    icon: current.weather?.[0]?.icon || '',
    tempMin: Math.round(current.main.temp_min),
    tempMax: Math.round(current.main.temp_max),
    humidity: current.main.humidity,
    wind: Math.round(current.wind.speed),
    feelsLike: Math.round(current.main.feels_like),
    pressure: current.main.pressure,
  }
}

export function getChartInfo(current, forecast, mode, lang = 'uk', part = 'day') {
  const list =
    mode === 'week'
      ? getWeekItems(forecast, lang, part)
      : getNext24HourItems(forecast, lang)

  return {
    labels: list.map((item) => item.label),
    values: list.map((item) => (mode === 'week' ? item.avgTemp : item.temp)),
  }
}
