/**
 * WeatherPulse Engine Architecture
 * Designed cleanly to switch modes easily between Mock Simulations and Live Production APIs.
 */

// ==========================================================================
// 1. COMPLEX SIMULATED DATA REPOSITORY
// ==========================================================================
const MOCK_WEATHER_DATABASE = {
    "london": {
        name: "London",
        condition: "Rainy",
        icon: "fa-cloud-showers-heavy",
        temp: 14,
        humidity: 88,
        windSpeed: 24,
        windDir: 210, // SSW
        uvIndex: 2,
        forecast: [
            { day: "Fri", temp: 13, icon: "fa-cloud-rain" },
            { day: "Sat", temp: 16, icon: "fa-cloud-sun" },
            { day: "Sun", temp: 15, icon: "fa-cloud" }
        ]
    },
    "tokyo": {
        name: "Tokyo",
        condition: "Cloudy",
        icon: "fa-cloud",
        temp: 19,
        humidity: 72,
        windSpeed: 14,
        windDir: 45, // NE
        uvIndex: 4,
        forecast: [
            { day: "Fri", temp: 21, icon: "fa-sun" },
            { day: "Sat", temp: 18, icon: "fa-cloud-showers-heavy" },
            { day: "Sun", temp: 20, icon: "fa-cloud" }
        ]
    },
    "cairo": {
        name: "Cairo",
        condition: "Sunny",
        icon: "fa-sun",
        temp: 36,
        humidity: 28,
        windSpeed: 8,
        windDir: 340, // NNW
        uvIndex: 11,
        forecast: [
            { day: "Fri", temp: 37, icon: "fa-sun" },
            { day: "Sat", temp: 38, icon: "fa-sun" },
            { day: "Sun", temp: 35, icon: "fa-sun" }
        ]
    },
    "new york": {
        name: "New York",
        condition: "Sunny",
        icon: "fa-sun",
        temp: 22,
        humidity: 50,
        windSpeed: 12,
        windDir: 270, // W
        uvIndex: 6,
        forecast: [
            { day: "Fri", temp: 24, icon: "fa-sun" },
            { day: "Sat", temp: 21, icon: "fa-cloud" },
            { day: "Sun", temp: 17, icon: "fa-cloud-showers-heavy" }
        ]
    },
    "sydney": {
        name: "Sydney",
        condition: "Snowy", // Simulated edge state for demonstration
        icon: "fa-snowflake",
        temp: 3,
        humidity: 92,
        windSpeed: 31,
        windDir: 180, // S
        uvIndex: 1,
        forecast: [
            { day: "Fri", temp: 2, icon: "fa-snowflake" },
            { day: "Sat", temp: 5, icon: "fa-cloud" },
            { day: "Sun", temp: 7, icon: "fa-cloud-sun" }
        ]
    }
};

// ==========================================================================
// 2. CORE CONFIGURATION (SWAP TO LIVE MODE HERE)
// ==========================================================================
const CONFIG = {
    USE_LIVE_API: false, // Flip this boolean to switch architectures instantly
    API_KEY: "YOUR_OPENWEATHERMAP_API_KEY_HERE",
    API_BASE_URL: "https://api.openweathermap.org/data/2.5/"
};

// ==========================================================================
// 3. APPLICATION CONTROLLER / BOOTSTRAPPER
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    const searchForm = document.getElementById("search-form");
    
    // Initial Hydration with Default City
    fetchWeatherPipeline("New York");

    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = document.getElementById("search-input").value.trim();
        if (query) {
            fetchWeatherPipeline(query);
        }
    });
}

// ==========================================================================
// 4. DATA PIPELINE INTERFACES (Decoupled Fetch Engine)
// ==========================================================================
async function fetchWeatherPipeline(cityName) {
    try {
        let weatherData = null;

        if (CONFIG.USE_LIVE_API) {
            weatherData = await getLiveAPIWeatherData(cityName);
        } else {
            weatherData = getSimulatedWeatherData(cityName);
        }

        if (weatherData) {
            updateDashboardUI(weatherData);
        } else {
            alert(`City "${cityName}" not found in simulated mode. Try New York, London, Tokyo, Cairo, or Sydney!`);
        }
    } catch (error) {
        console.error("Critical Engine Error Pipeline Failure:", error);
    }
}

/**
 * Strategy Pattern 1: Simulated Engine Loop
 */
function getSimulatedWeatherData(city) {
    const normalizeKey = city.toLowerCase().trim();
    return MOCK_WEATHER_DATABASE[normalizeKey] || null;
}

/**
 * Strategy Pattern 2: Live API Engine Hook
 * Maps OpenWeather API JSON patterns dynamically into standard WeatherPulse UI Contract objects.
 */
async function getLiveAPIWeatherData(city) {
    // Standard fetch blocks can overlay perfectly here later
    // Target endpoint syntax example: 
    const response = await fetch(`${CONFIG.API_BASE_URL}weather?q=${city}&units=metric&appid=${CONFIG.API_KEY}`);
    if (!response.ok) throw new Error("City not caught inside live metrics queries");
    const data = await response.json();
    
    // Abstracted structure payload mapping back to updateDashboardUI contract requirements
    return {
        name: data.name,
        condition: mapLiveConditionToSystemState(data.weather[0].main),
        icon: mapLiveIconToSystemIcon(data.weather[0].main),
        temp: Math.round(data.main.temp),
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // converts m/s to km/h
        windDir: data.wind.deg,
        uvIndex: 5, // Requires explicit alternative nested OpenWeather OneCall API, hardcoded fallback
        forecast: [
            { day: "Next Day", temp: Math.round(data.main.temp_max), icon: "fa-cloud-sun" },
            { day: "Day 2", temp: Math.round(data.main.temp), icon: "fa-cloud" },
            { day: "Day 3", temp: Math.round(data.main.temp_min), icon: "fa-snowflake" }
        ]
    };
}

// Helper mappings for the live API adapter conversion layer
function mapLiveConditionToSystemState(main) {
    if (main === "Rain" || main === "Drizzle" || main === "Thunderstorm") return "Rainy";
    if (main === "Snow") return "Snowy";
    if (main === "Clouds") return "Cloudy";
    return "Sunny"; // Clear, Mist, Smoke etc.
}
function mapLiveIconToSystemIcon(main) {
    if (main === "Rain" || main === "Drizzle") return "fa-cloud-showers-heavy";
    if (main === "Snow") return "fa-snowflake";
    if (main === "Clouds") return "fa-cloud";
    return "fa-sun";
}

// ==========================================================================
// 5. RENDERING ENGINE & UI COMPOSERS
// ==========================================================================
function updateDashboardUI(data) {
    // 1. Update Core Metadata
    document.getElementById("location-name").textContent = data.name;
    document.getElementById("current-date").textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'short', day: 'numeric'
    });
    
    // 2. Main Conditions Block
    document.getElementById("condition-text").textContent = data.condition;
    document.getElementById("current-temp").textContent = data.temp;
    
    const conditionIcon = document.getElementById("main-condition-icon");
    conditionIcon.className = `fa-solid ${data.icon} weather-icon-dynamic`;

    // 3. Dynamic Ambient System Engine Triggering FX System
    triggerWeatherEffects(data.condition);

    // 4. Update Wind Component Matrix
    document.getElementById("wind-speed").textContent = `${data.windSpeed} km/h`;
    document.getElementById("wind-dir-text").textContent = resolveCompassHeading(data.windDir);
    document.getElementById("compass-arrow").style.transform = `translate(-50%, -100%) rotate(${data.windDir}deg)`;

    // 5. Update UV Radial Gauge Progress
    document.getElementById("uv-value").textContent = data.uvIndex;
    document.getElementById("uv-level").textContent = resolveUVIntensityText(data.uvIndex);
    
    // Calculate SVG Stroke Offsets (126 path max)
    const uvOffset = 126 - (126 * (Math.min(data.uvIndex, 11) / 11));
    document.getElementById("uv-gauge-fill").style.strokeDashoffset = uvOffset;

    // 6. Update Atmosphere Sliders
    document.getElementById("humidity-value").textContent = `${data.humidity}%`;
    document.getElementById("humidity-bar").style.width = `${data.humidity}%`;

    // 7. Rebuild Forecast Component Grid Elements
    renderForecastGrid(data.forecast);
}

/**
 * Orchestrates Ambient Particles System Mechanics
 */
function triggerWeatherEffects(condition) {
    const body = document.body;
    const fxContainer = document.getElementById("weather-fx");
    
    // Clear structural states
    body.className = "";
    fxContainer.innerHTML = "";

    // Map system classes safely
    const targetClass = `weather-${condition.toLowerCase()}`;
    body.classList.add(targetClass);

    // Generate Context Particle Assets via Pure Dom Mechanics
    if (condition === "Rainy") {
        for (let i = 0; i < 60; i++) {
            const drop = document.createElement("div");
            drop.className = "rain-drop";
            drop.style.left = `${Math.random() * 100}%`;
            drop.style.top = `${Math.random() * -50}px`;
            drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
            drop.style.animationDelay = `${Math.random() * 2}s`;
            fxContainer.appendChild(drop);
        }
    } else if (condition === "Snowy") {
        for (let i = 0; i < 40; i++) {
            const flake = document.createElement("div");
            flake.className = "snowflake";
            flake.style.left = `${Math.random() * 100}%`;
            flake.style.top = `${Math.random() * -20}px`;
            const size = Math.random() * 4 + 2;
            flake.style.width = `${size}px`;
            flake.style.height = `${size}px`;
            flake.style.animationDuration = `${2 + Math.random() * 3}s`;
            flake.style.animationDelay = `${Math.random() * 5}s`;
            fxContainer.appendChild(flake);
        }
    }
}

/**
 * Component Dom Element Injection Builders
 */
function renderForecastGrid(forecastData) {
    const grid = document.getElementById("forecast-grid");
    grid.innerHTML = ""; // Flush template elements

    forecastData.forEach(item => {
        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <span class="forecast-day">${item.day}</span>
            <i class="fa-solid ${item.icon} forecast-icon"></i>
            <span class="forecast-temp">${item.temp}°C</span>
        `;
        grid.appendChild(card);
    });
}

// ==========================================================================
// 6. MATHEMATICAL UTILITY MAPPINGS
// ==========================================================================
function resolveCompassHeading(degrees) {
    const headings = ["North", "North-East", "East", "South-East", "South", "South-West", "West", "North-West"];
    const index = Math.round(((degrees % 360) / 45)) % 8;
    return headings[index];
}

function resolveUVIntensityText(index) {
    if (index <= 2) return "Low Risk";
    if (index <= 5) return "Moderate Risk";
    if (index <= 7) return "High Risk";
    return "Very High / Extreme";
}
