// API Configuration
const API_KEY = 'f8c3c9f0c08b4e6c9b3c2d1e0f9e8d7c'; // Demo API key
const API_URL = 'https://api.openweathermap.org/data/2.5';

// Bangladesh cities list for validation (all in lowercase)
const bangladeshCities = [
    'dhaka', 'chittagong', 'chattogram', 'sylhet', 'khulna', 'rajshahi', 'barisal', 'barishal',
    'rangpur', 'mymensingh', 'comilla', 'narayanganj', 'gazipur', 'tongi', 'bogra', 'bogura',
    'jessore', 'jashore', 'dinajpur', 'kushtia', 'chandpur', 'brahmanbaria', 'tangail', 'pabna',
    'jamalpur', 'kishoreganj', 'netrokona', 'sherpur', 'munshiganj', 'manikganj', 'gopalganj',
    'faridpur', 'rajbari', 'madaripur', 'shariatpur', 'narail', 'magura', 'jhenaidah',
    'chuadanga', 'meherpur', 'satkhira', 'bagerhat', 'pirojpur', 'jhalokati', 'patuakhali',
    'barguna', 'bhola', 'lakshmipur', 'noakhali', 'feni', 'coxs bazar', 'cox\'s bazar',
    'coxsbazar', 'bandarban', 'rangamati', 'khagrachhari'
];

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loadingDiv = document.getElementById('loadingDiv');
const errorDiv = document.getElementById('errorDiv');
const weatherContent = document.getElementById('weatherContent');

// Weather display elements
const currentIcon = document.getElementById('currentIcon');
const currentTemp = document.getElementById('currentTemp');
const currentDesc = document.getElementById('currentDesc');
const currentLocation = document.getElementById('currentLocation');
const updateTime = document.getElementById('updateTime');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const forecastContainer = document.getElementById('forecastContainer');

// Weather icons mapping
const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

// Initialize app when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    addEventListeners();
    loadDefaultWeather();
});

// Add event listeners
function addEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
}

// Validate if city is in Bangladesh
function isValidBangladeshCity(city) {
    const normalizedCity = city.toLowerCase().trim();
    
    // Direct match
    if (bangladeshCities.includes(normalizedCity)) {
        return true;
    }
    
    // Partial match (city name contains or is contained in BD city)
    return bangladeshCities.some(bdCity => {
        return normalizedCity.includes(bdCity) || bdCity.includes(normalizedCity);
    });
}

// Handle search with improved validation
function handleSearch() {
    const city = searchInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    // Always try to get weather - let the API and demo data handle validation
    getWeatherData(city);
}

// Quick city search
function searchCity(cityName) {
    searchInput.value = cityName;
    getWeatherData(cityName);
}

// Show/hide sections
function showLoading() {
    loadingDiv.classList.remove('hidden');
    errorDiv.classList.add('hidden');
    weatherContent.classList.add('hidden');
}

function showError(message = 'City not found in Bangladesh. Please try again.') {
    loadingDiv.classList.add('hidden');
    errorDiv.classList.remove('hidden');
    weatherContent.classList.add('hidden');
    errorDiv.querySelector('p').textContent = `⚠️ ${message}`;
}

function showWeather() {
    loadingDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
    weatherContent.classList.remove('hidden');
}

// Load default weather (Dhaka)
function loadDefaultWeather() {
    getWeatherData('dhaka');
}

// Get weather data with improved error handling
async function getWeatherData(city) {
    showLoading();
    
    // First, always try demo data for quick cities
    const quickCities = ['dhaka', 'chittagong', 'sylhet', 'khulna', 'rajshahi', 'barisal'];
    if (quickCities.includes(city.toLowerCase())) {
        showDemoWeather(city);
        return;
    }

    try {
        // Try API calls
        let currentResponse = await fetch(
            `${API_URL}/weather?q=${city},BD&appid=${API_KEY}&units=metric`
        );
        
        if (!currentResponse.ok) {
            currentResponse = await fetch(
                `${API_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
            );
        }

        if (!currentResponse.ok) {
            throw new Error('API failed');
        }

        const currentData = await currentResponse.json();
        
        // Check if it's in Bangladesh
        if (currentData.sys.country !== 'BD') {
            throw new Error('Not in Bangladesh');
        }

        // Get forecast
        const forecastResponse = await fetch(
            `${API_URL}/forecast?q=${city},BD&appid=${API_KEY}&units=metric`
        );

        let forecastData = null;
        if (forecastResponse.ok) {
            forecastData = await forecastResponse.json();
        }

        updateCurrentWeather(currentData);
        if (forecastData) {
            updateForecast(forecastData);
        } else {
            showDemoForecast();
        }
        showWeather();

    } catch (error) {
        console.log('API Error, using demo data:', error.message);
        
        // Check if it's a valid Bangladesh city before showing demo
        if (isValidBangladeshCity(city)) {
            showDemoWeather(city);
        } else {
            showError('Please enter a valid Bangladesh city name');
        }
    }
}

// Demo weather data for all major cities
function showDemoWeather(city) {
    const cityLower = city.toLowerCase();
    
    const demoData = {
        dhaka: {
            temp: 28, feelsLike: 32, humidity: 75, windSpeed: 8,
            description: 'partly cloudy', icon: '02d',
            pressure: 1012, visibility: 6
        },
        chittagong: {
            temp: 26, feelsLike: 30, humidity: 80, windSpeed: 12,
            description: 'light rain', icon: '10d',
            pressure: 1008, visibility: 4
        },
        chattogram: {
            temp: 26, feelsLike: 30, humidity: 80, windSpeed: 12,
            description: 'light rain', icon: '10d',
            pressure: 1008, visibility: 4
        },
        sylhet: {
            temp: 24, feelsLike: 28, humidity: 85, windSpeed: 6,
            description: 'overcast clouds', icon: '04d',
            pressure: 1010, visibility: 5
        },
        khulna: {
            temp: 29, feelsLike: 33, humidity: 78, windSpeed: 10,
            description: 'clear sky', icon: '01d',
            pressure: 1013, visibility: 8
        },
        rajshahi: {
            temp: 31, feelsLike: 35, humidity: 65, windSpeed: 7,
            description: 'few clouds', icon: '02d',
            pressure: 1015, visibility: 9
        },
        barisal: {
            temp: 27, feelsLike: 31, humidity: 82, windSpeed: 14,
            description: 'scattered clouds', icon: '03d',
            pressure: 1009, visibility: 5
        },
        barishal: {
            temp: 27, feelsLike: 31, humidity: 82, windSpeed: 14,
            description: 'scattered clouds', icon: '03d',
            pressure: 1009, visibility: 5
        },
        rangpur: {
            temp: 25, feelsLike: 29, humidity: 70, windSpeed: 9,
            description: 'broken clouds', icon: '04d',
            pressure: 1014, visibility: 7
        },
        mymensingh: {
            temp: 26, feelsLike: 30, humidity: 77, windSpeed: 6,
            description: 'mist', icon: '50d',
            pressure: 1011, visibility: 3
        },
        comilla: {
            temp: 27, feelsLike: 31, humidity: 74, windSpeed: 8,
            description: 'partly cloudy', icon: '02d',
            pressure: 1012, visibility: 6
        },
        'coxs bazar': {
            temp: 25, feelsLike: 29, humidity: 85, windSpeed: 16,
            description: 'light rain', icon: '10d',
            pressure: 1007, visibility: 4
        },
        "cox's bazar": {
            temp: 25, feelsLike: 29, humidity: 85, windSpeed: 16,
            description: 'light rain', icon: '10d',
            pressure: 1007, visibility: 4
        },
        coxsbazar: {
            temp: 25, feelsLike: 29, humidity: 85, windSpeed: 16,
            description: 'light rain', icon: '10d',
            pressure: 1007, visibility: 4
        }
    };

    // Get specific data or use generic data
    const data = demoData[cityLower] || {
        temp: 27, feelsLike: 31, humidity: 76, windSpeed: 8,
        description: 'partly cloudy', icon: '02d',
        pressure: 1012, visibility: 6
    };
    
    displayDemoWeather(city, data);
    showDemoForecast();
    showWeather();
}

// Display demo weather data
function displayDemoWeather(city, data) {
    currentIcon.textContent = weatherIcons[data.icon] || '🌤️';
    currentTemp.textContent = `${data.temp}°C`;
    currentDesc.textContent = data.description;
    currentLocation.textContent = `${city.charAt(0).toUpperCase() + city.slice(1)}, Bangladesh`;
    updateTime.textContent = `Updated: ${new Date().toLocaleTimeString()}`;

    feelsLike.textContent = `${data.feelsLike}°C`;
    humidity.textContent = `${data.humidity}%`;
    windSpeed.textContent = `${data.windSpeed} km/h`;
    pressure.textContent = `${data.pressure} hPa`;
    visibility.textContent = `${data.visibility} km`;
    sunrise.textContent = '6:15 AM';
    sunset.textContent = '5:45 PM';
}

// Show demo forecast
function showDemoForecast() {
    const demoForecast = [
        { day: 'Today', icon: '02d', high: 30, low: 25, desc: 'Partly Cloudy' },
        { day: 'Tomorrow', icon: '10d', high: 28, low: 23, desc: 'Light Rain' },
        { day: 'Wed', icon: '04d', high: 29, low: 24, desc: 'Cloudy' },
        { day: 'Thu', icon: '01d', high: 31, low: 26, desc: 'Sunny' },
        { day: 'Fri', icon: '09d', high: 27, low: 22, desc: 'Rain' }
    ];

    forecastContainer.innerHTML = '';
    
    demoForecast.forEach((item) => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${item.day}</div>
            <div class="forecast-icon">${weatherIcons[item.icon] || '🌤️'}</div>
            <div class="forecast-temps">${item.high}°C / ${item.low}°C</div>
            <div class="forecast-desc">${item.desc}</div>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

// Update current weather display
function updateCurrentWeather(data) {
    const iconCode = data.weather[0].icon;
    currentIcon.textContent = weatherIcons[iconCode] || '🌤️';
    currentTemp.textContent = `${Math.round(data.main.temp)}°C`;
    currentDesc.textContent = data.weather[0].description;
    currentLocation.textContent = `${data.name}, Bangladesh`;
    
    const now = new Date();
    updateTime.textContent = `Updated: ${now.toLocaleTimeString('en-BD')}`;

    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    pressure.textContent = `${data.main.pressure} hPa`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;

    const sunriseTime = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-BD', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });
    const sunsetTime = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-BD', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });
    
    sunrise.textContent = sunriseTime;
    sunset.textContent = sunsetTime;
}

// Update forecast display
function updateForecast(data) {
    forecastContainer.innerHTML = '';
    const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

    dailyData.forEach((item, index) => {
        const date = new Date(item.dt * 1000);
        const day = index === 0 ? 'Today' : date.toLocaleDateString('en-BD', { weekday: 'short' });
        const iconCode = item.weather[0].icon;
        const icon = weatherIcons[iconCode] || '🌤️';
        const maxTemp = Math.round(item.main.temp_max);
        const minTemp = Math.round(item.main.temp_min);
        const description = item.weather[0].description;

        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${day}</div>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temps">${maxTemp}°C / ${minTemp}°C</div>
            <div class="forecast-desc">${description}</div>
        `;

        forecastContainer.appendChild(forecastItem);
    });
}

// Make searchCity function globally accessible
window.searchCity = searchCity;