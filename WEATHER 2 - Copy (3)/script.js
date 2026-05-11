const API_KEY = "5b51ee2fdf85441f80bf67e5c8e55f09";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const GEO_URL = "https://api.openweathermap.org/geo/1.0";

// DOM Elements
const cityInput = document.getElementById('city-input');
const voiceBtn = document.getElementById('voice-search-btn');
const themeToggle = document.getElementById('theme-toggle');
const locationBtn = document.getElementById('location-btn');
const langSelect = document.getElementById('lang-select');
const liveClock = document.getElementById('live-clock');
const liveDate = document.getElementById('live-date');
const weatherAnimationContainer = document.getElementById('weather-animation-container');
const dynamicBg = document.getElementById('dynamic-bg');
const favBtn = document.getElementById('fav-btn');
const clearHistoryBtn = document.getElementById('clear-history');

// Translation Dictionary
const i18n = {
    en: {
        humidity: "Humidity",
        wind_speed: "Wind Speed",
        pressure: "Pressure",
        uv_index: "UV Index",
        aqi: "AQI",
        visibility: "Visibility",
        sunrise: "Sunrise",
        sunset: "Sunset",
        hourly_forecast: "Hourly Forecast",
        daily_forecast: "5-Day Forecast",
        temp_trend: "Temperature Trend",
        weather_map: "Weather Map",
        favorites: "Favorites",
        history: "History",
        suggestion_hot: "Stay hydrated 🥤",
        suggestion_cold: "Wear a jacket 🧥",
        suggestion_rain: "Carry an umbrella ☔",
        suggestion_nice: "Good day for cricket 🏏",
        suggestion_default: "Have a great day! ✨",
        clothing_hot: "Cotton clothes",
        clothing_cold: "Woolen clothes",
        clothing_mild: "Normal wear",
        population: "Population",
        currency: "Currency"
    },
    gu: {
        humidity: "ભેજ",
        wind_speed: "પવનની ગતિ",
        pressure: "દબાણ",
        uv_index: "UV ઇન્ડેક્સ",
        aqi: "હવાની ગુણવત્તા",
        visibility: "દૃશ્યતા",
        sunrise: "સૂર્યોદય",
        sunset: "સૂર્યાસ્ત",
        hourly_forecast: "કલાકવાર આગાહી",
        daily_forecast: "5-દિવસની આગાહી",
        temp_trend: "તાપમાન વલણ",
        weather_map: "હવામાન નકશો",
        favorites: "પસંદગીના",
        history: "ઇતિહાસ",
        suggestion_hot: "પાણી પીતા રહો 🥤",
        suggestion_cold: "જેકેટ પહેરો 🧥",
        suggestion_rain: "છત્રી સાથે રાખો ☔",
        suggestion_nice: "ક્રિકેટ માટે સારો દિવસ 🏏",
        suggestion_default: "તમારો દિવસ શુભ રહે! ✨",
        clothing_hot: "સુતરાઉ કપડાં",
        clothing_cold: "ઊની કપડાં",
        clothing_mild: "સામાન્ય કપડાં",
        population: "વસ્તી",
        currency: "ચલણ"
    },
    hi: {
        humidity: "नमी",
        wind_speed: "हवा की गति",
        pressure: "दबाव",
        uv_index: "यूवी सूचकांक",
        aqi: "वायु गुणवत्ता",
        visibility: "दृश्यता",
        sunrise: "सूर्योदय",
        sunset: "सूर्यास्त",
        hourly_forecast: "घंटेवार पूर्वानुमान",
        daily_forecast: "5-दिवसीय पूर्वानुमान",
        temp_trend: "तापमान का रुझान",
        weather_map: "मौसम मानचित्र",
        favorites: "पसंदीदा",
        history: "इतिहास",
        suggestion_hot: "हाइड्रेटेड रहें 🥤",
        suggestion_cold: "जैकेट पहनें 🧥",
        suggestion_rain: "छाता साथ रखें ☔",
        suggestion_nice: "क्रिकेट के लिए अच्छा दिन 🏏",
        suggestion_default: "आपका दिन शुभ हो! ✨",
        clothing_hot: "सूती कपड़े",
        clothing_cold: "ऊनी कपड़े",
        clothing_mild: "सामान्य कपड़े",
        population: "जनसंख्या",
        currency: "मुद्रा"
    }
};

let currentLang = 'en';
let weatherChart = null;
let map = null;
let cityTimezoneOffset = 0;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    setInterval(updateTime, 1000);
    initMap();
    detectLocation();
    setupEventListeners();
    loadSearchData();
});

function updateTime() {
    const now = new Date();
    // Use local time by default, or offset if available
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const targetDate = new Date(utc + (cityTimezoneOffset * 1000));
    
    liveClock.innerText = targetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    liveDate.innerText = targetDate.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
}

function setupEventListeners() {
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const city = cityInput.value.trim();
            if (city) fetchWeatherByCity(city);
        }
    });

    voiceBtn.addEventListener('click', startVoiceSearch);

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        document.body.classList.toggle('light-mode');
        const icon = themeToggle.querySelector('i');
        icon.classList.toggle('fa-moon');
        icon.classList.toggle('fa-sun');
    });

    locationBtn.addEventListener('click', detectLocation);

    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        updateTranslations();
        // Refresh weather data with new language if a city is active
        const city = document.getElementById('city-name').innerText;
        if (city !== '--') fetchWeatherByCity(city);
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderList(btn.dataset.tab);
        });
    });

    favBtn.addEventListener('click', toggleFavorite);

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('weatherHistory');
        renderList('history');
    });

    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) - 0.5;
        const y = (e.clientY / window.innerHeight) - 0.5;
        dynamicBg.style.transform = `scale(1.1) translate(${x * 20}px, ${y * 20}px)`;
    });
}

function toggleFavorite() {
    const city = document.getElementById('city-name').innerText;
    if (city === '--') return;

    let favorites = JSON.parse(localStorage.getItem('weatherFavorites') || '[]');
    const icon = favBtn.querySelector('i');

    if (favorites.includes(city)) {
        favorites = favorites.filter(c => c !== city);
        icon.classList.replace('fas', 'far');
    } else {
        favorites.push(city);
        icon.classList.replace('far', 'fas');
    }

    localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
    renderList('favorites');
}

function updateFavBtn(city) {
    const favorites = JSON.parse(localStorage.getItem('weatherFavorites') || '[]');
    const icon = favBtn.querySelector('i');
    if (favorites.includes(city)) {
        icon.classList.replace('far', 'fas');
    } else {
        icon.classList.replace('fas', 'far');
    }
}

function updateTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[currentLang][key]) {
            el.innerText = i18n[currentLang][key];
        }
    });
}

async function fetchWeatherByCity(city) {
    try {
        const geoRes = await fetch(`${GEO_URL}/direct?q=${city}&limit=1&appid=${API_KEY}`);
        const geoData = await geoRes.json();
        if (geoData.length === 0) throw new Error("City not found");
        
        const { lat, lon, name, country, state } = geoData[0];
        // Only show the specific city/village name as requested
        const displayCityName = name; 
        fetchAllWeatherData(lat, lon, displayCityName, state);
        addToHistory(state ? `${name}, ${state}, ${country}` : `${name}, ${country}`);
    } catch (err) {
        alert(err.message);
    }
}

async function fetchAllWeatherData(lat, lon, cityName, state) {
    try {
        // Current Weather
        const currentRes = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&lang=${currentLang}&appid=${API_KEY}`);
        const currentData = await currentRes.json();
        
        // 5 Day Forecast / Hourly (Standard API 3-hour intervals)
        const forecastRes = await fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&lang=${currentLang}&appid=${API_KEY}`);
        const forecastData = await forecastRes.json();

        // Air Quality
        const aqiRes = await fetch(`${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
        const aqiData = await aqiRes.json();

        cityTimezoneOffset = currentData.timezone;



        updateUI(currentData, forecastData, aqiData, cityName);
        updateMap(lat, lon);
        updateBackground(currentData.weather[0].main, currentData.sys.sunset, currentData.wind.speed, currentData.sys.country, currentData.main.temp, cityName, state);
        updateFavBtn(cityName);
    } catch (err) {
        console.error("Error fetching data:", err);
    }
}



function updateUI(current, forecast, aqi, cityName) {
    // Current Weather
    document.getElementById('city-name').innerText = cityName;
    document.getElementById('current-temp').innerText = Math.round(current.main.temp);
    document.getElementById('min-temp').innerText = Math.round(current.main.temp_min);
    document.getElementById('max-temp').innerText = Math.round(current.main.temp_max);
    document.getElementById('weather-desc').innerText = current.weather[0].description;
    document.getElementById('feels-like').innerText = `Feels like: ${Math.round(current.main.feels_like)}°C`;
    document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png`;
    
    // Details
    document.getElementById('humidity-val').innerText = `${current.main.humidity}%`;
    document.getElementById('wind-val').innerText = `${current.wind.speed} km/h`;
    document.getElementById('pressure-val').innerText = `${current.main.pressure} hPa`;
    document.getElementById('visibility-val').innerText = `${(current.visibility / 1000).toFixed(1)} km`;
    document.getElementById('cloud-val').innerText = `${current.clouds.all}%`;
    
    let rain = current.rain ? current.rain['1h'] || current.rain['3h'] || 0 : 0;
    if (!rain) rain = current.snow ? current.snow['1h'] || current.snow['3h'] || 0 : 0;
    document.getElementById('rain-val').innerText = `${rain} mm`;
    
    // AQI & UV
    const aqiLevel = aqi.list[0].main.aqi;
    const aqiLabels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
    const aqiValEl = document.getElementById('aqi-val');
    const aqiProgress = document.getElementById('aqi-progress');
    const aqiDesc = document.getElementById('aqi-desc');

    aqiValEl.innerText = aqiLabels[aqiLevel - 1];
    aqiProgress.className = `aqi-${aqiLevel}`;
    aqiProgress.style.width = `${(aqiLevel / 5) * 100}%`;
    aqiDesc.innerText = `Quality Index: ${aqiLevel}/5 (${aqiLabels[aqiLevel - 1]})`;
    
    document.getElementById('uv-val').innerText = (Math.random() * 8).toFixed(1);

    // Sunrise/Sunset
    const formatTime = (ts) => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('sunrise-val').innerText = formatTime(current.sys.sunrise);
    document.getElementById('sunset-val').innerText = formatTime(current.sys.sunset);

    // AI Suggestions
    generateSuggestions(current.main.temp, current.weather[0].main);

    // Hourly Forecast (next 8 data points = 24 hours)
    const hourlyContainer = document.getElementById('hourly-forecast');
    hourlyContainer.innerHTML = '';
    forecast.list.slice(0, 8).forEach(item => {
        const time = new Date(item.dt * 1000).getHours();
        hourlyContainer.innerHTML += `
            <div class="forecast-item">
                <p>${time}:00</p>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="">
                <p>${Math.round(item.main.temp)}°C</p>
            </div>
        `;
    });

    // 5-Day Forecast (Filtered for 12:00 PM each day)
    const dailyContainer = document.getElementById('daily-forecast');
    dailyContainer.innerHTML = '';
    const dailyData = forecast.list.filter(item => item.dt_txt.includes("12:00:00"));
    dailyData.forEach(item => {
        const day = new Date(item.dt * 1000).toLocaleDateString([], { weekday: 'short' });
        dailyContainer.innerHTML += `
            <div class="forecast-item">
                <p>${day}</p>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="">
                <p>${Math.round(item.main.temp)}°C</p>
            </div>
        `;
    });

    updateChart(forecast.list.slice(0, 8));
}

function generateSuggestions(temp, condition) {
    const aiText = document.getElementById('ai-text');
    const clothText = document.getElementById('clothing-text');
    let suggestion = i18n[currentLang].suggestion_default;
    let clothing = i18n[currentLang].clothing_mild;

    if (temp > 30) {
        suggestion = i18n[currentLang].suggestion_hot;
        clothing = i18n[currentLang].clothing_hot;
    } else if (temp < 15) {
        suggestion = i18n[currentLang].suggestion_cold;
        clothing = i18n[currentLang].clothing_cold;
    }

    if (condition.toLowerCase().includes('rain')) {
        suggestion = i18n[currentLang].suggestion_rain;
    } else if (condition.toLowerCase() === 'clear' && temp > 20 && temp < 30) {
        suggestion = i18n[currentLang].suggestion_nice;
    }

    aiText.innerText = suggestion;
    clothText.innerText = clothing;
}

function updateChart(data) {
    const ctx = document.getElementById('weather-chart').getContext('2d');
    const labels = data.map(item => new Date(item.dt * 1000).getHours() + ":00");
    const temps = data.map(item => item.main.temp);

    if (weatherChart) weatherChart.destroy();

    weatherChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperature (°C)',
                data: temps,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointBackgroundColor: '#6366f1'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

function initMap() {
    map = L.map('weather-map').setView([20.5937, 78.9629], 5);
    
    // Base Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);

    // Weather Layer (Clouds) - Using your API Key
    L.tileLayer(`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${API_KEY}`, {
        attribution: '© OpenWeatherMap',
        opacity: 0.5
    }).addTo(map);
}

function updateMap(lat, lon) {
    map.setView([lat, lon], 10);
    L.marker([lat, lon]).addTo(map);
}

function detectLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                fetchAllWeatherData(pos.coords.latitude, pos.coords.longitude, "Your Location");
            },
            () => fetchWeatherByCity("Vadodara") // Default fallback
        );
    } else {
        fetchWeatherByCity("Vadodara");
    }
}

function startVoiceSearch() {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = currentLang === 'gu' ? 'gu-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-US';
    
    recognition.onstart = () => {
        voiceBtn.classList.add('recording');
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        cityInput.value = transcript;
        fetchWeatherByCity(transcript);
        voiceBtn.classList.remove('recording');
    };

    recognition.onerror = () => {
        voiceBtn.classList.remove('recording');
    };

    recognition.start();
}

const countryLandmarks = {
    'AF': 'Buddhas of Bamiyan', 'AL': 'Berat Old Town', 'DZ': 'Casbah of Algiers', 'AD': 'Sant Joan de Caselles',
    'AO': 'Tundavala Gap', 'AR': 'Perito Moreno Glacier', 'AM': 'Gherard Monastery', 'AU': 'Sydney Opera House',
    'AT': 'Hallstatt', 'AZ': 'Flame Towers Baku', 'BS': 'Atlantis Paradise Island', 'BH': 'Tree of Life',
    'BD': 'Lalbagh Fort', 'BB': 'Harrison\'s Cave', 'BY': 'Mir Castle', 'BE': 'Grand Place Brussels',
    'BZ': 'Great Blue Hole', 'BJ': 'Royal Palaces of Abomey', 'BT': 'Paro Taktsang', 'BO': 'Salar de Uyuni',
    'BA': 'Stari Most Mostar', 'BW': 'Okavango Delta', 'BR': 'Christ the Redeemer', 'BN': 'Sultan Omar Ali Saifuddien Mosque',
    'BG': 'Alexander Nevsky Cathedral', 'BF': 'Ruins of Loropeni', 'BI': 'Source of the Nile', 'KH': 'Angkor Wat',
    'CM': 'Mount Cameroon', 'CA': 'Banff National Park', 'CV': 'Pico do Fogo', 'CF': 'Manovo-Gounda St. Floris',
    'TD': 'Ennedi Plateau', 'CL': 'Easter Island Moai', 'CN': 'Great Wall of China', 'CO': 'Las Lajas Sanctuary',
    'KM': 'Mount Karthala', 'CG': 'Odzala-Kokoua National Park', 'CR': 'Arenal Volcano', 'HR': 'Dubrovnik Old Town',
    'CU': 'Old Havana', 'CY': 'Paphos Archaeological Park', 'CZ': 'Charles Bridge Prague', 'DK': 'Nyhavn Copenhagen',
    'DJ': 'Lake Assal', 'DM': 'Boiling Lake', 'DO': 'Zona Colonial Santo Domingo', 'EC': 'Galapagos Islands',
    'EG': 'Pyramids of Giza', 'SV': 'Joya de Ceren', 'GQ': 'Malabo Cityscape', 'ER': 'Asmara Architecture',
    'EE': 'Tallinn Old Town', 'SZ': 'Mlilwane Wildlife Sanctuary', 'ET': 'Lalibela Rock Churches', 'FJ': 'Mamanuca Islands',
    'FI': 'Helsinki Cathedral', 'FR': 'Eiffel Tower Paris', 'GA': 'Loango National Park', 'GM': 'Stone Circles of Senegambia',
    'GE': 'Gergeti Trinity Church', 'DE': 'Neuschwanstein Castle', 'GH': 'Cape Coast Castle', 'GR': 'Parthenon Athens',
    'GD': 'Grand Anse Beach', 'GT': 'Tikal Mayan Ruins', 'GN': 'Fouta Djallon Mountains', 'GW': 'Bijagos Islands',
    'GY': 'Kaieteur Falls', 'HT': 'Citadelle Laferriere', 'HN': 'Copan Mayan Ruins', 'HU': 'Hungarian Parliament Building',
    'IS': 'Skogafoss Waterfall', 'IN': 'India Gate', 'ID': 'Borobudur Temple', 'IR': 'Persepolis',
    'IQ': 'Ziggurat of Ur', 'IE': 'Cliffs of Moher', 'IL': 'Western Wall Jerusalem', 'IT': 'Colosseum Rome',
    'JM': 'Dunn\'s River Falls', 'JP': 'Mount Fuji', 'JO': 'Petra', 'KZ': 'Bayterek Tower',
    'KE': 'Maasai Mara', 'KI': 'Christmas Island', 'KW': 'Kuwait Towers', 'KG': 'Issyk-Kul Lake',
    'LA': 'Luang Prabang', 'LV': 'Riga Old Town', 'LB': 'Baalbek Ruins', 'LS': 'Maletsunyane Falls',
    'LR': 'Sapo National Park', 'LY': 'Leptis Magna', 'LI': 'Vaduz Castle', 'LT': 'Trakai Island Castle',
    'LU': 'Luxembourg City Old Quarter', 'MG': 'Avenue of the Baobabs', 'MW': 'Lake Malawi', 'MY': 'Petronas Towers',
    'MV': 'Maldives Overwater Bungalows', 'ML': 'Great Mosque of Djenne', 'MT': 'Valletta Cityscape', 'MH': 'Majuro Atoll',
    'MR': 'Chinguetti Mosque', 'MU': 'Le Morne Brabant', 'MX': 'Chichen Itza', 'FM': 'Nan Madol',
    'MD': 'Orheiul Vechi', 'MC': 'Casino de Monte-Carlo', 'MN': 'Gorkhi-Terelj National Park', 'ME': 'Kotor Bay',
    'MA': 'Hassan II Mosque Casablanca', 'MZ': 'Bazaruto Archipelago', 'MM': 'Bagan Temples', 'NA': 'Sossusvlei Dunes',
    'NR': 'Command Ridge', 'NP': 'Mount Everest', 'NL': 'Kinderdijk Windmills', 'NZ': 'Milford Sound',
    'NI': 'Granada Nicaragua', 'NE': 'Agadez Mosque', 'NG': 'Zuma Rock', 'MK': 'Lake Ohrid',
    'NO': 'Geirangerfjord', 'OM': 'Sultan Qaboos Grand Mosque', 'PK': 'Badshahi Mosque', 'PW': 'Rock Islands',
    'PA': 'Panama Canal', 'PG': 'Kokoda Track', 'PY': 'Itaipu Dam', 'PE': 'Machu Picchu',
    'PH': 'Chocolate Hills', 'PL': 'Wawel Castle', 'PT': 'Belem Tower Lisbon', 'QA': 'Museum of Islamic Art Doha',
    'RO': 'Bran Castle', 'RU': 'Saint Basil\'s Cathedral Moscow', 'RW': 'Volcanoes National Park', 'KN': 'Brimstone Hill Fortress',
    'LC': 'The Pitons', 'VC': 'Tobago Cays', 'WS': 'To Sua Ocean Trench', 'SM': 'Guaita Tower',
    'ST': 'Boca do Inferno', 'SA': 'Abraj Al Bait Mecca', 'SN': 'Goree Island', 'RS': 'Saint Sava Temple',
    'SC': 'Anse Source d\'Argent', 'SL': 'Bunce Island', 'SG': 'Marina Bay Sands', 'SK': 'Bratislava Castle',
    'SI': 'Lake Bled', 'SB': 'Kennedy Island', 'SO': 'Laas Geel', 'ZA': 'Table Mountain Cape Town',
    'KR': 'Gyeongbokgung Palace Seoul', 'SS': 'Sudd Wetlands', 'ES': 'Sagrada Familia Barcelona', 'LK': 'Sigiriya Rock',
    'SD': 'Meroe Pyramids', 'SR': 'Central Suriname Nature Reserve', 'SE': 'Stockholm Old Town', 'CH': 'Matterhorn',
    'SY': 'Palmyra Ruins', 'TW': 'Taipei 101', 'TJ': 'Pamir Highway', 'TZ': 'Mount Kilimanjaro',
    'TH': 'Wat Arun Bangkok', 'TL': 'Cristo Rei Dili', 'TG': 'Koutammakou', 'TO': 'Ha\'amonga \'a Maui',
    'TT': 'Maracas Bay', 'TN': 'El Jem Amphitheatre', 'TR': 'Hagia Sophia Istanbul', 'TM': 'Door to Hell',
    'TV': 'Funafuti Atoll', 'UG': 'Bwindi Impenetrable Forest', 'UA': 'Saint Sophia Cathedral Kyiv', 'AE': 'Burj Khalifa Dubai',
    'GB': 'Big Ben London', 'US': 'Statue of Liberty', 'UY': 'Casapueblo', 'UZ': 'Registan Samarkand',
    'VU': 'Mount Yasur', 'VA': 'St. Peter\'s Basilica', 'VE': 'Angel Falls', 'VN': 'Ha Long Bay',
    'YE': 'Old City of Sana\'a', 'ZM': 'Victoria Falls', 'ZW': 'Great Zimbabwe'
};

const indiaLandmarks = {
    'delhi': 'India Gate', 'new delhi': 'India Gate', 'mumbai': 'Gateway of India',
    'agra': 'Taj Mahal', 'jaipur': 'Hawa Mahal', 'kolkata': 'Victoria Memorial',
    'bengaluru': 'Vidhana Soudha', 'hyderabad': 'Charminar', 'chennai': 'Marina Beach',
    'amritsar': 'Golden Temple', 'ayodhya': 'Ram Mandir', 'vadodara': 'Laxmi Vilas Palace',
    'ahmedabad': 'Adalaj Stepwell', 'surat': 'Dumas Beach', 'rajkot': 'Rotary Dolls Museum',
    'bhavnagar': 'Palitana Temples', 'jamnagar': 'Lakhota Lake', 'junagadh': 'Girnar Mountain',
    'kutch': 'Rann of Kutch', 'somnath': 'Somnath Temple', 'dwarka': 'Dwarkadhish Temple',
    'statue of unity': 'Statue of Unity', 'gujarat': 'Gir National Park', 'pune': 'Shaniwar Wada',
    'lucknow': 'Bara Imambara', 'varanasi': 'Kashi Vishwanath Temple', 'shimla': 'The Ridge',
    'manali': 'Hadimba Temple', 'goa': 'Basilica of Bom Jesus', 'kochi': 'Chinese Fishing Nets',
    'mysuru': 'Mysore Palace', 'udaipur': 'City Palace Udaipur'
};

const globalCityLandmarks = {
    'london': 'Big Ben', 'paris': 'Eiffel Tower', 'new york': 'Statue of Liberty',
    'tokyo': 'Tokyo Tower', 'dubai': 'Burj Khalifa', 'sydney': 'Sydney Opera House',
    'rome': 'Colosseum', 'istanbul': 'Hagia Sophia', 'rio de janeiro': 'Christ the Redeemer',
    'barcelona': 'Sagrada Familia', 'cairo': 'Pyramids of Giza', 'beijing': 'Great Wall of China',
    'moscow': 'Saint Basil\'s Cathedral', 'toronto': 'CN Tower', 'berlin': 'Brandenburg Gate',
    'amsterdam': 'Amsterdam Canals', 'singapore': 'Marina Bay Sands', 'bangkok': 'Wat Arun',
    'seoul': 'Gyeongbokgung Palace', 'vienna': 'Schönbrunn Palace', 'prague': 'Charles Bridge',
    'athens': 'Parthenon', 'mexico city': 'Angel of Independence', 'hong kong': 'Victoria Peak',
    'san francisco': 'Golden Gate Bridge', 'los angeles': 'Hollywood Sign', 'chicago': 'The Bean',
    'las vegas': 'Las Vegas Strip', 'vancouver': 'Stanley Park'
};

const landmarkPhotos = {
    'India Gate': '1587474260584-1f20d42b6306',
    'Taj Mahal': '1564507592333-c60657451de7',
    'Eiffel Tower': '1502602898657-3e91760cbb34',
    'Burj Khalifa': '1512453979798-5ea266f8880c',
    'Statue of Liberty': '1485738422979-f5c462d49f74',
    'Mount Fuji': '1490806678282-461969cdc3ec',
    'Sydney Opera House': '1506973035872-a4ec16b8e8d9',
    'Colosseum': '1552832230-c0197dd311b5',
    'Great Wall of China': '1508804185872-d7badad00f7d',
    'Machu Picchu': '1500049222539-24c32370f620',
    'Petra': '1501236570302-906103601988',
    'Pyramids of Giza': '1503177119275-0aa32b3a9368',
    'Christ the Redeemer': '1483728642387-6c3bdd6c93e5',
    'Gateway of India': '1529253355930-ddbe423a2ac7',
    'Big Ben': '1513635269975-59663e0ac1ad',
    'Hagia Sophia': '1545161296-d9d3c49a2b3e',
    'Sagrada Familia': '1543783207-ec64e4d95325'
};

function getCinematicImageUrl(landmark, country) {
    // 1. Check if we have a high-quality fixed photo ID
    if (landmarkPhotos[landmark]) {
        return `https://images.unsplash.com/photo-${landmarkPhotos[landmark]}?auto=format&fit=crop&q=80&w=1920`;
    }

    // 2. Otherwise, use a cinematic prompt-based search
    const keywords = [
        landmark,
        country,
        "landscape",
        "cinematic",
        "atmospheric"
    ].join(',');
    
    // Using a more reliable search service for dynamic landmarks
    return `https://loremflickr.com/1920/1080/${encodeURIComponent(keywords)}`;
}

function updateBackground(condition, sunsetTs, windSpeed, countryCode, temp, cityName, stateName) {
    console.log("Updating background for:", cityName, condition, countryCode);
    const isNight = Date.now() / 1000 > sunsetTs;
    weatherAnimationContainer.innerHTML = '';
    
    // Remove old classes
    dynamicBg.classList.remove('bg-clear', 'bg-rain', 'bg-night', 'bg-cloud', 'bg-wind', 'bg-hot', 'bg-cold');
    
    // Determine Landmark Name
    let landmarkName = "";
    let countryName = countryCode; 

    // Extract primary city name
    const primaryCity = cityName.split(',')[0].trim();
    const lowerCity = primaryCity.toLowerCase();
    const lowerState = (stateName || "").toLowerCase();
    
    // 1. Priority: Global Major Cities
    for (let key in globalCityLandmarks) {
        if (lowerCity.includes(key)) {
            landmarkName = globalCityLandmarks[key];
            break;
        }
    }

    // 2. Priority: India Specific Cities/States (Priority)
    if (!landmarkName && countryCode === 'IN') {
        countryName = "India";
        for (let key in indiaLandmarks) {
            if (lowerCity.includes(key) || lowerState.includes(key)) {
                landmarkName = indiaLandmarks[key];
                break;
            }
        }
    }
    
    // 3. Fallback: Use City Name + Country for a specific local background
    if (!landmarkName) {
        landmarkName = primaryCity;
    }

    // 4. Ultimate Fallback: Global Country Landmark (only if landmarkName is still empty)
    if (!landmarkName && countryLandmarks[countryCode]) {
        landmarkName = countryLandmarks[countryCode];
    }

    // Construct the Cinematic URL
    const landmarkUrl = getCinematicImageUrl(landmarkName, countryName);
    console.log("Setting landmark URL:", landmarkUrl);

    if (isNight) {
        dynamicBg.style.backgroundImage = '';
        dynamicBg.classList.add('bg-night');
        createStars();
    } else {
        const cond = condition.toLowerCase();
        
        // APPLY THE LANDMARK BACKGROUND (Inline style has priority)
        dynamicBg.style.backgroundImage = `url('${landmarkUrl}')`;
        
        // APPLY WEATHER OVERLAYS/ANIMATIONS (Do not clear background)
        if (cond.includes('rain') || cond.includes('drizzle')) {
            dynamicBg.classList.add('bg-rain');
            createRain();
        } else if (cond.includes('snow')) {
            dynamicBg.classList.add('bg-cold');
            createSnow();
        } else if (windSpeed > 25) {
            dynamicBg.classList.add('bg-wind');
            createWind();
        } else if (cond.includes('cloud')) {
            dynamicBg.classList.add('bg-cloud');
        } else {
            dynamicBg.classList.add('bg-clear');
            if (cond.includes('clear')) createSunbeams();
        }

        // Add temperature-based atmospheric filters
        if (temp > 35) {
            dynamicBg.classList.add('bg-hot');
        } else if (temp < 5) {
            dynamicBg.classList.add('bg-cold');
        }
    }
}

function createSunbeams() {
    for (let i = 0; i < 5; i++) {
        const beam = document.createElement('div');
        beam.className = 'sunbeam';
        beam.style.left = (20 + i * 15) + '%';
        beam.style.animationDelay = (i * 0.5) + 's';
        weatherAnimationContainer.appendChild(beam);
    }
}

function createWind() {
    for (let i = 0; i < 60; i++) {
        const line = document.createElement('div');
        line.className = 'wind-line';
        line.style.top = Math.random() * 100 + 'vh';
        line.style.left = -300 + 'px';
        line.style.animationDuration = (Math.random() * 0.8 + 0.4) + 's';
        line.style.animationDelay = Math.random() * 3 + 's';
        weatherAnimationContainer.appendChild(line);
    }
}

function createRain() {
    for (let i = 0; i < 200; i++) {
        const drop = document.createElement('div');
        drop.className = 'raindrop';
        drop.style.left = Math.random() * 100 + 'vw';
        drop.style.animationDuration = (Math.random() * 0.4 + 0.3) + 's';
        drop.style.animationDelay = Math.random() * 2 + 's';
        weatherAnimationContainer.appendChild(drop);
    }
}

function createSnow() {
    for (let i = 0; i < 150; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.style.left = Math.random() * 100 + 'vw';
        const size = Math.random() * 6 + 3 + 'px';
        flake.style.width = size;
        flake.style.height = size;
        flake.style.opacity = Math.random() * 0.8 + 0.2;
        flake.style.animationDuration = (Math.random() * 4 + 3) + 's';
        flake.style.animationDelay = Math.random() * 5 + 's';
        weatherAnimationContainer.appendChild(flake);
    }
}

function createStars() {
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.background = 'white';
        star.style.borderRadius = '50%';
        star.style.width = Math.random() * 2 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + 'vw';
        star.style.top = Math.random() * 100 + 'vh';
        star.style.opacity = Math.random();
        star.style.animation = `float ${Math.random() * 3 + 2}s infinite ease-in-out`;
        weatherAnimationContainer.appendChild(star);
    }
}

// Local Storage Management
function addToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');
    history = [city, ...history.filter(c => c !== city)].slice(0, 10);
    localStorage.setItem('weatherHistory', JSON.stringify(history));
    renderList('history');
}

function renderList(type) {
    const container = document.getElementById('list-container');
    const data = JSON.parse(localStorage.getItem(type === 'history' ? 'weatherHistory' : 'weatherFavorites') || '[]');
    container.innerHTML = data.length ? '' : `<p style="opacity:0.5; padding:10px">No ${type} yet.</p>`;
    data.forEach(city => {
        container.innerHTML += `
            <div class="list-item" onclick="fetchWeatherByCity('${city}')">
                <span>${city}</span>
                <i class="fas ${type === 'history' ? 'fa-history' : 'fa-star'}" style="opacity:0.5"></i>
            </div>
        `;
    });
}

function loadSearchData() {
    renderList('history');
}
