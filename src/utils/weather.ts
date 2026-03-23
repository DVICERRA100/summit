// Open-Meteo Weather API — Free, no API key needed
// https://open-meteo.com/en/docs

export interface DailyForecast {
  date: string                 // ISO date string e.g. "2024-03-22"
  tempMax: number              // °F
  tempMin: number              // °F
  windSpeedMax: number         // mph
  precipitationSum: number     // inches
  weatherCode: number          // WMO weather code
  weatherDescription: string   // Human-readable description
}

export interface WeatherData {
  daily: DailyForecast[]
  elevation: number            // Model elevation (meters)
  loading: boolean
  error: string | null
}

// WMO Weather Codes -> Human-readable
const WEATHER_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  85: 'Light snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm w/ light hail',
  99: 'Thunderstorm w/ heavy hail',
}

function celsiusToFahrenheit(c: number): number {
  return Math.round(c * 9 / 5 + 32)
}

function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371)
}

function mmToInches(mm: number): number {
  return Math.round(mm * 0.0393701 * 100) / 100
}

export async function fetchWeatherForecast(lat: number, lng: number): Promise<WeatherData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,windspeed_10m_max,precipitation_sum,weathercode&temperature_unit=celsius&windspeed_unit=kmh&precipitation_unit=mm&timezone=auto&forecast_days=7`

    const response = await fetch(url)
    if (!response.ok) throw new Error(`Weather API error: ${response.status}`)
    
    const data = await response.json()

    const daily: DailyForecast[] = data.daily.time.map((date: string, i: number) => ({
      date,
      tempMax: celsiusToFahrenheit(data.daily.temperature_2m_max[i]),
      tempMin: celsiusToFahrenheit(data.daily.temperature_2m_min[i]),
      windSpeedMax: kmhToMph(data.daily.windspeed_10m_max[i]),
      precipitationSum: mmToInches(data.daily.precipitation_sum[i]),
      weatherCode: data.daily.weathercode[i],
      weatherDescription: WEATHER_CODES[data.daily.weathercode[i]] || 'Unknown',
    }))

    return {
      daily,
      elevation: data.elevation || 0,
      loading: false,
      error: null,
    }
  } catch (err) {
    return {
      daily: [],
      elevation: 0,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to fetch weather',
    }
  }
}

// Weather icon emoji based on WMO code
export function getWeatherEmoji(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌧️'
  if (code <= 65) return '🌧️'
  if (code <= 67) return '🧊'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌦️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}
