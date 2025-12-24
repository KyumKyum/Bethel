// src/routes/+page.ts
import type { PageLoad } from './$types';

// Define types for our data structure
export type WeatherData = {
    temp: number;
    humidity: number;
    aqi: { score: number; label: string };
};

export type ForecastItem = {
    time: string;
    temp: number;
    iconType: 'sun' | 'cloud' | 'rain' | 'moon'; 
};

export const load: PageLoad = async () => {
    // Mock Data - Replace this with real API calls later
    const home: WeatherData = {
        temp: 21,
        humidity: 45,
        aqi: { score: 42, label: 'GOOD' }
    };

    const outside: WeatherData = {
        temp: 25,
        humidity: 50,
        aqi: { score: 75, label: 'MODERATE' }
    };

    const todaySummary = {
        condition: 'PARTLY CLOUDY',
        high: 26,
        low: 18
    };

    // Generate 24h forecast (1 hour interval)
    const forecast: ForecastItem[] = Array.from({ length: 24 }, (_, i) => {
        const hour = (new Date().getHours() + i) % 24;
        const timeStr = `${hour.toString().padStart(2, '0')}:00`;
        
        // Simple logic to vary icons for demo
        let icon: 'sun' | 'moon' | 'cloud' = 'sun';
        if (hour < 6 || hour > 19) icon = 'moon';
        else if (hour % 3 === 0) icon = 'cloud';

        return {
            time: timeStr,
            temp: 22 + Math.floor(Math.random() * 5), // Random temp between 22-27
            iconType: icon
        };
    });

    return {
        home,
        outside,
        todaySummary,
        forecast
    };
};