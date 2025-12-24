<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import { fetchWeatherData, type WeatherState, type ForecastItem } from '$lib/logic/weather';
    import PixelCard from '$lib/components/PixelCard.svelte';

    // --- 1. Asset Imports (Indicators) ---
    import aqiGood from '$lib/assets/indicator/aqi_good.png';
    import aqiWarning from '$lib/assets/indicator/aqi_warning.png';
    import aqiBad from '$lib/assets/indicator/aqi_bad.png';

    import humProper from '$lib/assets/indicator/hum_proper.png';
    import humDry from '$lib/assets/indicator/hum_dry.png';
    import humHumid from '$lib/assets/indicator/hum_humid.png';

    import tempWarm from '$lib/assets/indicator/temp_warm.png';
    import tempCold from '$lib/assets/indicator/temp_cold.png';
    import tempHot from '$lib/assets/indicator/temp_hot.png';

    // --- 2. Asset Imports (Weather) ---
    import clearSun from '$lib/assets/weather/clear_sun.png';
    import clearMoon from '$lib/assets/weather/clear_moon.png';
    import overcastSun from '$lib/assets/weather/overcast_sun.png';
    import overcastMoon from '$lib/assets/weather/overcast_moon.png';
    import cloudySun from '$lib/assets/weather/cloudy_sun.png';
    import cloudyMoon from '$lib/assets/weather/cloudy_moon.png';
    import rain from '$lib/assets/weather/rain.png';
    import snow from '$lib/assets/weather/snow.png';

    // --- 3. State Management ---
    
    // Home Sensors (Default to NaN until sensors connect)
    let homeData = $state({
        temp: 'NaN',
        humidity: 'NaN',
        aqi: { score: 0, label: 'NaN' }
    });

    // Location & Weather (Fetched from API)
    let locationData = $state<WeatherState>({
        locationName: 'Loading...',
        temp: '-',
        humidity: '-',
        aqi: { score: 0, label: '-' },
        condition: '-',
        high: 0,
        low: 0
    });

    let forecastData = $state<ForecastItem[]>([]);
    
    // Clock State
    let timeStr = $state("00:00:00");
    let dateStr = $state("0000.00.00");

    // --- 4. Logic Helpers ---

    function getTempIcon(t: number | string) {
        if (t === 'NaN' || t === '-') return tempWarm;
        const temp = Number(t);
        if (temp < 10) return tempCold;
        if (temp > 28) return tempHot;
        return tempWarm;
    }

    function getHumIcon(h: number | string) {
        if (h === 'NaN' || h === '-') return humProper;
        const hum = Number(h);
        if (hum < 30) return humDry;
        if (hum > 70) return humHumid;
        return humProper;
    }

    function getAqiIcon(score: number) {
        if (score === 0) return aqiGood;
        if (score > 3) return aqiBad;
        if (score === 3) return aqiWarning;
        return aqiGood;
    }

    function getWeatherIcon(condition: string, hour: number = new Date().getHours()) {
        const isNight = hour < 6 || hour >= 19;
        const c = condition.toLowerCase();
        if (c.includes('rain')) return rain;
        if (c.includes('snow')) return snow;
        if (c.includes('clear')) return isNight ? clearMoon : clearSun;
        if (c.includes('overcast')) return isNight ? overcastMoon : overcastSun;
        return isNight ? cloudyMoon : cloudySun;
    }

    // --- 5. Lifecycle & Intervals ---

    async function loadWeather() {
        // Default Seoul Coordinates
        let lat = 37.5665;
        let lon = 126.9780;

        // Try Geolocation
        if (navigator.geolocation) {
            try {
                const position: any = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject);
                });
                lat = position.coords.latitude;
                lon = position.coords.longitude;
            } catch (e) {
                console.log("Geo denied/failed, using default (Seoul)");
            }
        }

        const result = await fetchWeatherData(lat, lon);
        locationData = result.current;
        forecastData = result.forecast;
    }

    onMount(() => {
        // Initial Fetch
        loadWeather();

        // Weather Interval (15 min)
        const weatherInterval = setInterval(loadWeather, 15 * 60 * 1000);

        // Clock Interval (1 sec)
        const updateClock = () => {
            const now = new Date();
            // Time
            timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
            // Date: yyyy.mm.dd
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            dateStr = `${yyyy}.${mm}.${dd}`;
        };
        
        updateClock(); // Run immediately
        const clockInterval = setInterval(updateClock, 1000);

        return () => {
            clearInterval(weatherInterval);
            clearInterval(clockInterval);
        };
    });
</script>

<div class="dashboard-container">
    
    <div class="left-col">
        <PixelCard title="HOME" class="h-full">
            <div class="stat-stack">
                
                <div class="sensors-group">
                    <div class="stat-row">
                        <div class="icon-box"><img src={getTempIcon(homeData.temp)} alt="Temp" /></div>
                        <div class="stat-info">
                            <span class="label">TEMP</span>
                            <span class="value">{homeData.temp}°C</span>
                        </div>
                    </div>
                    
                    <div class="divider"></div>

                    <div class="stat-row">
                        <div class="icon-box"><img src={getHumIcon(homeData.humidity)} alt="Humidity" /></div>
                        <div class="stat-info">
                            <span class="label">HUMIDITY</span>
                            <span class="value">{homeData.humidity}%</span>
                        </div>
                    </div>

                    <div class="divider"></div>

                    <div class="stat-row">
                        <div class="icon-box"><img src={getAqiIcon(homeData.aqi.score)} alt="AQI" /></div>
                        <div class="stat-info">
                            <span class="label">AQI: {homeData.aqi.label}</span>
                            <span class="value">({homeData.aqi.score})</span>
                        </div>
                    </div>
                </div>

                <div class="clock-display">
                    <div class="date-text">{dateStr}</div>
                    <div class="time-text">{timeStr}</div>
                 </div>

            </div>
        </PixelCard>
    </div>

    <div class="right-col">
        
        <PixelCard title={locationData.locationName}>
            <div class="flex-row-center">
                <div class="stat-pill">
                    <img src={getTempIcon(locationData.temp)} class="mini-icon" alt="T"/>
                    <span>TEMP: {locationData.temp}°C</span>
                </div>
                <div class="stat-pill">
                    <img src={getHumIcon(locationData.humidity)} class="mini-icon" alt="H"/>
                    <span>HUM: {locationData.humidity}%</span>
                </div>
                <div class="stat-pill">
                    <img src={getAqiIcon(locationData.aqi.score)} class="mini-icon" alt="A"/>
                    <span>AQI: {locationData.aqi.score}</span>
                </div>
            </div>
        </PixelCard>

        <div class="weather-wrapper">
            <PixelCard title="WEATHER">
                <div class="today-summary">
                    <img src={getWeatherIcon(locationData.condition)} class="main-weather-icon" alt="Weather"/>
                    <div class="today-text">
                        <h3>TODAY</h3>
                        <p>{locationData.condition}</p>
                        <p>H:{locationData.high}°C / L:{locationData.low}°C</p>
                    </div>
                </div>

                <div class="sub-header">12-HOUR FORECAST (3 HR INTERVAL)</div>
                
                <div class="forecast-centered">
                    {#each forecastData as item}
                        <div class="forecast-item">
                            <img src={getWeatherIcon(item.iconType, parseInt(item.time))} alt="icon" />
                            <span class="time">{item.time}</span>
                            <span class="temp">{item.temp}°C</span>
                        </div>
                    {/each}
                </div>
            </PixelCard>
        </div>

        <PixelCard>
            <div class="message-box">
                <p>SYSTEM STATUS: ONLINE. SENSORS ARE WARMING UP. WAITING FOR LOCAL DATA STREAM...</p>
            </div>
        </PixelCard>
        
    </div>
</div>

<style>
    /* --- Main Layout --- */
    .dashboard-container {
        display: flex;
        flex-direction: row;
        gap: 1.5rem;
        height: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 1rem;
        box-sizing: border-box;
        font-family: 'PfStardust30', monospace;
    }

    .left-col { flex: 0 0 280px; display: flex; flex-direction: column; }
    .right-col { flex: 1; display: flex; flex-direction: column; gap: 1.5rem; min-width: 0; }
    .weather-wrapper { flex: 1; }

    /* --- Left Column Internals --- */
    :global(.h-full) { height: 100%; }

    .stat-stack {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .sensors-group {
        flex: 1; /* Takes available top space */
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
    }

    .stat-row { display: flex; align-items: center; gap: 1rem; }
    .stat-info { display: flex; flex-direction: column; }
    .label { font-size: 0.8rem; opacity: 0.7; margin-bottom: 0.2rem; }
    .value { font-size: 1.5rem; font-weight: bold; }
    .divider { height: 2px; background: rgba(0,0,0,0.1); width: 100%; }

    /* Clock & Date Section */
    .clock-display {
        flex: 0 0 110px; /* Fixed height for the clock area */
        display: flex;
        flex-direction: column; /* Stack Date over Time */
        justify-content: center; /* Vertical Center */
        align-items: center;     /* Horizontal Center */
        width: 100%;
        border-top: 2px dashed rgba(0,0,0,0.2);
    }

    .date-text {
        font-size: 1rem;
        opacity: 0.8;
        margin-bottom: 0.2rem;
    }

    .time-text {
        font-size: 2.2rem;
        font-weight: bold;
    }

    /* --- Right Column Internals --- */
    .flex-row-center { display: flex; flex-wrap: wrap; justify-content: space-around; align-items: center; gap: 1rem; }
    .stat-pill { display: flex; align-items: center; gap: 0.5rem; font-size: 1.2rem; }

    /* Weather */
    .today-summary {
        display: flex; align-items: center; gap: 1.5rem;
        background: rgba(0,0,0,0.05); padding: 1rem;
        border-radius: 8px; border: 2px solid #000; margin-bottom: 1rem;
    }
    .today-text h3 { margin: 0; font-size: 1.8rem; }
    .today-text p { margin: 0; font-size: 1rem; }
    .sub-header { font-size: 0.9rem; margin-bottom: 0.5rem; text-transform: uppercase; text-align: center; }

    .forecast-centered { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; }
    .forecast-item {
        flex: 0 0 70px;
        border: 2px solid #000; padding: 0.5rem;
        display: flex; flex-direction: column; align-items: center;
        background: #fff; text-align: center;
    }

    .message-box { text-align: center; width: 100%; }
    .message-box p { font-size: 0.9rem; line-height: 1.4; margin: 0; }

    /* Images */
    img { image-rendering: pixelated; }
    .icon-box img { width: 48px; height: auto; }
    .mini-icon { width: 32px; height: 32px; object-fit: contain; }
    .main-weather-icon { width: 80px; height: auto; }

    @media (max-width: 768px) {
        .dashboard-container { flex-direction: column; }
        .left-col { width: 100%; }
        .time-text { font-size: 1.8rem; }
    }
</style>