// Klucz API 
const API_KEY = '9f69980e690bf697ffc862c063d74f30';

// Elementy DOM
const cityInput = document.getElementById('cityInput');
const weatherButton = document.getElementById('weatherButton');
const currentWeatherData = document.getElementById('currentWeatherData');
const forecastData = document.getElementById('forecastData');

// Obsługa kliknięcia przycisku
weatherButton.addEventListener('click', getWeatherData);

// Obsługa naciśnięcia Enter w polu tekstowym
cityInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        getWeatherData();
    }
});

function getWeatherData() {
    const city = cityInput.value.trim();
    
    if (!city) {
        alert('Proszę wprowadzić nazwę miasta');
        return;
    }
    
    // Wyświetlanie komunikatu ładowania
    currentWeatherData.innerHTML = '<div class="loading">Ładowanie danych pogodowych...</div>';
    forecastData.innerHTML = '<div class="loading">Ładowanie prognozy pogody...</div>';
    
    // Pobieranie bieżącej pogody za pomocą XMLHttpRequest
    getCurrentWeather(city);
    
    // Pobieranie prognozy za pomocą Fetch API
    getWeatherForecast(city);
}

// Pobieranie bieżącej pogody za pomocą XMLHttpRequest
function getCurrentWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;
    
    const xhr = new XMLHttpRequest();
    
    xhr.open('GET', url, true);
    
    xhr.onload = function() {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);

            console.log("Odpowiedź z Current Weather API:", data);

            displayCurrentWeather(data);
        } else {
            currentWeatherData.innerHTML = '<div class="error">Nie udało się pobrać danych pogodowych. Sprawdź nazwę miasta.</div>';
        }
    };
    
    xhr.onerror = function() {
        currentWeatherData.innerHTML = '<div class="error">Wystąpił błąd podczas pobierania danych.</div>';
    };
    
    xhr.send();
}

// Pobieranie prognozy za pomocą Fetch API
function getWeatherForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;
    
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Nie udało się pobrać prognozy');
            }
            return response.json();
        })
        .then(data => {
            console.log("Odpowiedź z 5-day Forecast API:", data);
            displayWeatherForecast(data);
        })
        .catch(error => {
            console.error('Błąd:', error);
            forecastData.innerHTML = '<div class="error">Nie udało się pobrać prognozy pogody.</div>';
        });
}

// Wyświetlanie bieżącej pogody
function displayCurrentWeather(data) {
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    
    currentWeatherData.innerHTML = `
        <div class="weather-info">
            <img src="${iconUrl}" alt="${data.weather[0].description}" class="weather-icon">
            <div class="weather-details">
                <div class="temperature">${Math.round(data.main.temp)}°C</div>
                <div class="description">${data.weather[0].description}</div>
                <div class="details">
                    <div class="detail-item">
                        <span>Odczuwalna:</span>
                        <span>${Math.round(data.main.feels_like)}°C</span>
                    </div>
                    <div class="detail-item">
                        <span>Wilgotność:</span>
                        <span>${data.main.humidity}%</span>
                    </div>
                    <div class="detail-item">
                        <span>Ciśnienie:</span>
                        <span>${data.main.pressure} hPa</span>
                    </div>
                    <div class="detail-item">
                        <span>Wiatr:</span>
                        <span>${data.wind.speed} m/s</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Wyświetlanie prognozy pogody
function displayWeatherForecast(data) {
    // Grupujemy prognozy według dnia
    const dailyForecasts = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
        if (!dailyForecasts[dayKey]) dailyForecasts[dayKey] = [];
        dailyForecasts[dayKey].push(item);
    });

    let forecastHTML = '<div class="forecast-items">';

    for (const dayKey in dailyForecasts) {
        const dayForecasts = dailyForecasts[dayKey];
        const date = new Date(dayKey);
        const dayName = date.toLocaleDateString('pl-PL', { weekday: 'short' });
        const dayNumber = date.getDate();
        const month = date.getMonth() + 1;

        // Klikalny div dla dnia
        forecastHTML += `
            <div class="forecast-item" data-day="${dayKey}">
                <div class="forecast-date">${dayName}, ${dayNumber}.${month}</div>
                <div class="day-summary">
                    <img src="https://openweathermap.org/img/wn/${dayForecasts[0].weather[0].icon}.png" alt="${dayForecasts[0].weather[0].description}">
                    <div class="forecast-temp">${Math.round(dayForecasts[0].main.temp)}°C</div>
                    <div class="forecast-desc">${dayForecasts[0].weather[0].description}</div>
                </div>
                <div class="hourly-forecast" style="display:none;"></div>
            </div>
        `;
    }

    forecastHTML += '</div>';
    forecastData.innerHTML = forecastHTML;

    // Dodajemy event listener dla każdego dnia
    document.querySelectorAll('.forecast-item').forEach(item => {
        item.addEventListener('click', () => {
            const hourlyContainer = item.querySelector('.hourly-forecast');
            if (hourlyContainer.style.display === 'none') {
                // Pokazujemy prognozę godzinową
                const dayKey = item.getAttribute('data-day');
                const hourlyForecasts = dailyForecasts[dayKey];
                let hourlyHTML = '<div class="forecast-items">';
                hourlyForecasts.forEach(f => {
                    const date = new Date(f.dt * 1000);
                    const hours = date.getHours();
                    hourlyHTML += `
                        <div class="forecast-item">
                            <div class="forecast-date">${hours}:00</div>
                            <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}.png" alt="${f.weather[0].description}">
                            <div class="forecast-temp">${Math.round(f.main.temp)}°C</div>
                            <div class="forecast-desc">${f.weather[0].description}</div>
                        </div>
                    `;
                });
                hourlyHTML += '</div>';
                hourlyContainer.innerHTML = hourlyHTML;
                hourlyContainer.style.display = 'block';
            } else {
                hourlyContainer.style.display = 'none';
            }
        });
    });
}

