export async function getCityByIp() {
  const response = await fetch('https://ipapi.co/json/')

  if (!response.ok) {
    throw new Error('IP lookup failed')
  }

  const data = await response.json()

  if (!data.city || data.latitude == null || data.longitude == null) {
    throw new Error('IP lookup failed')
  }

  return {
    name: data.city,
    state: data.region || '',
    country: data.country_code || '',
    lat: Number(data.latitude),
    lon: Number(data.longitude),
  }
}
