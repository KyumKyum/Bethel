// src/lib/logic/weather.ts
import { env } from '$env/dynamic/public';

const API_KEY = env.PUBLIC_OPENWEATHER_API_KEY;
// using Standard 2.5 API (Free, 3-hour forecast steps)
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export type WeatherState = {
    temp: number | string;
    humidity: number | string;
    aqi: { score: number; label: string };
    condition: string;
    high: number;
    low: number;
    locationName: string;
};

export type ForecastItem = {
    time: string;
    temp: number;
    iconType: 'clear' | 'cloud' | 'rain' | 'snow' | 'overcast' | 'moon';
};

// --- Helper Functions ---

function mapIcon(id: number, iconCode: string): ForecastItem['iconType'] {
    const isNight = iconCode.includes('n');
    if (id >= 200 && id < 600) return 'rain';
    if (id >= 600 && id < 700) return 'snow';
    if (id === 800) return isNight ? 'moon' : 'clear';
    if (id > 800) {
        if (id === 804) return isNight ? 'overcast' : 'overcast';
        return isNight ? 'moon' : 'cloud';
    }
    return 'cloud';
}

function mapAqi(score: number) {
    if (score <= 2) return { score, label: 'GOOD' };
    if (score === 3) return { score, label: 'MODERATE' };
    return { score, label: 'BAD' };
}

async function safeFetch(url: string) {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) {
        console.error(`API Error ${res.status} for ${url}:`, data.message);
        throw new Error(data.message || `API Failed: ${res.status}`);
    }
    return data;
}

// --- Main Fetch Function ---

export async function fetchWeatherData(lat: number, lon: number) {
    console.log(`Fetching Weather (12h Forecast) for: ${lat}, ${lon}`);

    try {
        const [weatherData, aqiData, forecastData] = await Promise.all([
            safeFetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
            safeFetch(`${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
            safeFetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
        ]);

        // --- Process Current Data ---
        const current: WeatherState = {
            locationName: weatherData.name || 'Unknown',
            temp: Math.round(weatherData.main.temp),
            humidity: weatherData.main.humidity,
            aqi: aqiData.list && aqiData.list[0] ? mapAqi(aqiData.list[0].main.aqi) : { score: 0, label: 'N/A' },
            condition: weatherData.weather[0].main.toUpperCase(),
            high: Math.round(weatherData.main.temp_max),
            low: Math.round(weatherData.main.temp_min)
        };

        // --- Process Forecast Data (Next 12 Hours) ---
        // The API returns data in 3-hour steps.
        // Slice(0, 5) gets: Now, +3h, +6h, +9h, +12h
        const forecastList: ForecastItem[] = forecastData.list.slice(0, 5).map((item: any) => {
            const date = new Date(item.dt * 1000);
            const hours = date.getHours();
            return {
                // Format: "14:00"
                time: `${hours.toString().padStart(2, '0')}:00`,
                temp: Math.round(item.main.temp),
                iconType: mapIcon(item.weather[0].id, item.weather[0].icon)
            };
        });

        return { current, forecast: forecastList };

    } catch (error) {
        console.error("Weather Fetch Failed:", error);
        return {
            current: { locationName: 'ERROR', temp: '-', humidity: '-', aqi: { score: 0, label: 'ERR' }, condition: 'ERROR', high: 0, low: 0 },
            forecast: []
        };
    }
}