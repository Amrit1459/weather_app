// API Configuration
const API_KEY = '11bbe40436bc0b56c6e6a229d2f51caa'; // Replace with your OpenWeatherMap API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const weatherContainer = document.getElementById('weatherContainer');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = document.getElementById('loadingSpinner');

// City Name Elements
const cityName = document.getElementById('cityName');
const countryName = document.getElementById('countryName');
const dateTime = document.getElementById('dateTime');

// Weather Elements
const temperature = document.getElementById('temperature');
const weatherDesc = document.getElementById('weatherDesc');
const weatherIcon = document.getElementById('weatherIcon');

// Details Elements
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const visibility = document.getElementById('visibility');
const pressure = document.getElementById('pressure');
const maxTemp = document.getElementById('maxTemp');
const minTemp = document.getElementById('minTemp');
const clouds = document.getElementById('clouds');

// Forecast Container
const forecastContainer = document.getElementById('forecastContainer');

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
locationBtn.addEventListener('click', handleLocationClick);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

// Handle Search
function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
    } else {
        showError('Please enter a city name');
    }
}

// Handle Location Button
function handleLocationClick() {
    if (navigator.geolocation) {
        showLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoordinates(latitude, longitude);
            },
            (error) => {
                showLoading(false);
                showError('Unable to access your location. Please enable location services.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser');
    }
}

// Fetch Weather Data by City
async function fetchWeatherData(city) {
    showLoading(true);
    hideError();

    try {
        const response = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        displayWeather(data);

        // Fetch forecast data
        fetchForecastData(data.coord.lat, data.coord.lon);

        // Save to local storage
        localStorage.setItem('lastCity', city);
    } catch (error) {
        showError(`Error: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// Fetch Weather Data by Coordinates
async function fetchWeatherByCoordinates(lat, lon) {
    showLoading(true);
    hideError();

    try {
        const response = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {
            throw new Error('Unable to fetch weather data');
        }

        const data = await response.json();
        displayWeather(data);
        fetchForecastData(lat, lon);
    } catch (error) {
        showError(`Error: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// Fetch 5-Day Forecast
async function fetchForecastData(lat, lon) {
    try {
        const response = await fetch(
            `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) throw new Error('Unable to fetch forecast');

        const data = await response.json();
        displayForecast(data.list);
    } catch (error) {
        console.error('Forecast error:', error);
    }
}

// Display Current Weather
function displayWeather(data) {
    // Update city info
    cityName.textContent = data.name;
    countryName.textContent = `${data.sys.country}`;
    dateTime.textContent = formatDate(new Date());

    // Update weather info
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    weatherDesc.textContent = data.weather[0].description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    weatherIcon.alt = data.weather[0].description;

    // Update details
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    pressure.textContent = `${data.main.pressure} hPa`;
    maxTemp.textContent = `${Math.round(data.main.temp_max)}°C`;
    minTemp.textContent = `${Math.round(data.main.temp_min)}°C`;
    clouds.textContent = `${data.clouds.all}%`;

    // Show weather container
    weatherContainer.classList.add('active');
}

// Display 5-Day Forecast
function displayForecast(forecastList) {
    forecastContainer.innerHTML = '';

    // Get forecast for every 8th item (24 hours apart)
    const dailyForecasts = {};

    forecastList.forEach((forecast) => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        // Keep only one forecast per day (the first one)
        if (!dailyForecasts[day]) {
            dailyForecasts[day] = forecast;
        }
    });

    // Display up to 5 days
    Object.values(dailyForecasts).slice(0, 5).forEach((forecast) => {
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';

        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        forecastCard.innerHTML = `
            <p class="forecast-date">${dayName}</p>
            <img src="<https://openweathermap.org/img/wn/${forecast.weather>[0].icon}@2x.png" alt="Weather icon" class="forecast-icon">
            <p class="forecast-temp">${Math.round(forecast.main.temp)}°C</p>
            <p class="forecast-desc">${forecast.weather[0].description}</p>
        `;

        forecastContainer.appendChild(forecastCard);
    });
}

// Format Date
function formatDate(date) {
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

// Show Loading Spinner
function showLoading(show) {
    if (show) {
        loadingSpinner.classList.add('active');
        weatherContainer.classList.remove('active');
    } else {
        loadingSpinner.classList.remove('active');
    }
}

// Show Error Message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('active');
    weatherContainer.classList.remove('active');
}

// Hide Error Message
function hideError() {
    errorMessage.classList.remove('active');
}

// Load last searched city on page load
window.addEventListener('load', () => {
    const lastCity = localStorage.getItem('lastCity');
    if (lastCity) {
        cityInput.value = lastCity;
        fetchWeatherData(lastCity);
    }
});
