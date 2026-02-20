const cityInput = document.querySelector(".city-input");
const searchBtn = document.querySelector(".search-btn");
const notFoundSection = document.querySelector(".not-found");
const searchCitySection = document.querySelector(".search-city");
const weatherInfoSection = document.querySelector(".weather-info");
const countryTxt = document.querySelector(".country-txt");
const tempTxt = document.querySelector(".temp-text");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");
const weatherSummaryimg = document.querySelector(".weather-summary-img");
const ForcastItemsContainer = document.querySelector(".forcast-items-container");
const currentDateTxt = document.querySelector(".current-date-txt");
const aqiValueTxt = document.querySelector('.aqi-value-txt');
const pressureValueTxt = document.querySelector('.pressure-value-txt');
const apiKey = "1a32d1c90fb43418035c6e43334ca979";

searchBtn.addEventListener("click", () => {
    if (cityInput.value.trim() != '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur()
    }
});

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && cityInput.value.trim() != '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur()
    }
});

async function getFetchData(endpoint, city) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(apiUrl);
    return response.json();
}

async function updateWeatherInfo(city) {
    const weatherData = await getFetchData('weather', city);
    console.log(weatherData);
    if (weatherData.cod != 200) {
        document.body.classList.remove("weather-loaded");
        showDisplaySection(notFoundSection);
        return;
    }

    const {
        name: country,
        main: { temp, humidity, pressure },
        weather: [{ id, main }],
        coord: { lat, lon },
        wind: { speed }
    } = weatherData;

    countryTxt.innerText = country;
    pressureValueTxt.innerText = `${pressure} hPa`;
    tempTxt.innerText = `${Math.round(temp)} °C`;
    conditionTxt.innerText = main;
    humidityValueTxt.innerText = `${humidity} %`;
    windValueTxt.innerText = `${speed} M/s`;
    currentDateTxt.innerText = getCurrentDate();
    weatherSummaryimg.src = `./Assets/Img/weather/${getWeatherIcon(id)}.svg`;


    try {
        const aqi = await getAirQualityIndexByCoords(lat, lon);
        updateAqiColoredText(aqi);
    } catch (e) {
        console.error('AQI error:', e);
         updateAqiColoredText(null);
    }


    await updateForecastsInfo(city);
    changeBackground(main);
    showDisplaySection(weatherInfoSection);
}

async function updateForecastsInfo(city) {
    const forecastsData = await getFetchData('forecast', city);
    const timeTaken = '12:00:00';
    const todayDate = new Date().toISOString().split('T')[0];
    ForcastItemsContainer.innerHTML = '';
    forecastsData.list.forEach(forecast => {
        if (forecast.dt_txt.includes(timeTaken) && !forecast.dt_txt.includes(todayDate)) {
            updateForecastsItems(forecast);
        }
    });
}

function updateForecastsItems(weatherData) {
    console.log(weatherData);
    const {
        dt_txt: date,
        weather: [{ id }],
        main: { temp }
    } = weatherData;

    const dateTaken = new Date(date);
    const dateOptions = {
        day: '2-digit',
        month: 'short'
    };
    const formattedDate = dateTaken.toLocaleDateString('en-US', dateOptions);

    const forcastItem = `
        <div class="forcast-item">
            <h5 class="forcast-item-date regular-txt">${formattedDate}</h5>
            <img src="./Assets/Img/weather/${getWeatherIcon(id)}.svg"  alt="Thunder" class="forcast-item-img" />
            <h5 class="forcast-item-temp">${Math.round(temp)} °C</h5>
        </div>
    `;
    ForcastItemsContainer.innerHTML += forcastItem;
}

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm';
    else if (id <= 321) return 'drizzle';
    else if (id <= 531) return 'rain';
    else if (id <= 622) return 'snow';
    else if (id <= 781) return 'atmosphere';
    else if (id <= 800) return 'clear';
    else return 'clouds';
}

function getCurrentDate() {
    const date = new Date();
    const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    };
    return date.toLocaleDateString('en-IN', options);
}

function showDisplaySection(section) {
    [weatherInfoSection, searchCitySection, notFoundSection]
        .forEach(section => section.style.display = 'none');

    section.style.display = 'flex';
    return;
}

function changeBackground(condition) {
    const body = document.body;

    const backgrounds = {
        Clear: "Assets/Img/clear.png",
        Clouds: "Assets/Img/clouds.png",
        Rain: "Assets/Img/rain.png",
        Snow: "Assets/Img/snow.png",
        Thunderstorm: "Assets/Img/thunder.png",
        Drizzle: "Assets/Img/drizzle.png",
        Mist: "Assets/Img/mist.png",
        Haze: "Assets/Img/haze.png",
        Smoke: "Assets/Img/smoke.png",
        Fog: "Assets/Img/fog.png",
    };

    const bgImage = backgrounds[condition] || "Assets/Img/bg.jpg";

    body.style.backgroundImage = `url("${bgImage}")`;

    // Remove blur
    body.classList.add("weather-loaded");
}


async function getAirQualityIndexByCoords(lat, lon) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error('Failed to fetch AQI');
    const data = await response.json();
    // OpenWeatherMap AQI scale: 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
    return data.list?.[0]?.main?.aqi ?? null;
}

// Helper: map numeric AQI to label

function mapAqiLabel(aqi) {
    const map = {
        1: "Good",
        2: "Fair",
        3: "Moderate",
        4: "Poor",
        5: "Very Poor"
    };
    return map[aqi] || "N/A";
}


function getAqiClass(aqi) {
    switch (aqi) {
        case 1: return "aqi-good";
        case 2: return "aqi-fair";
        case 3: return "aqi-moderate";
        case 4: return "aqi-poor";
        case 5: return "aqi-very-poor";
        default: return "";
    }
}


function updateAqiColoredText(aqi) {
    // Remove previous color classes
    aqiValueTxt.classList.remove("aqi-good", "aqi-fair", "aqi-moderate", "aqi-poor", "aqi-very-poor");

    if (!aqi || aqi < 1 || aqi > 5) {
        aqiValueTxt.innerText = "N/A";
        return;
    }

    const label = mapAqiLabel(aqi);
    const className = getAqiClass(aqi);

    aqiValueTxt.innerText = `${label}`;
    aqiValueTxt.classList.add(className);
}

