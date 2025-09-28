// Minimal script.js for Time Zone Converter
let currTz = '', selTz = '', tzData = [];
let popCities = [
    { name: 'New York', timezone: 'America/New_York', country: 'USA' },
    { name: 'London', timezone: 'Europe/London', country: 'UK' },
    { name: 'Tokyo', timezone: 'Asia/Tokyo', country: 'Japan' },
    { name: 'Sydney', timezone: 'Australia/Sydney', country: 'Australia' },
    { name: 'Paris', timezone: 'Europe/Paris', country: 'France' },
    { name: 'Dubai', timezone: 'Asia/Dubai', country: 'UAE' },
    { name: 'Mumbai', timezone: 'Asia/Kolkata', country: 'India' },
    { name: 'Singapore', timezone: 'Asia/Singapore', country: 'Singapore' }
];
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const timezoneSelect = document.getElementById('timezoneSelect');
const localTime = document.getElementById('localTime');
const localDate = document.getElementById('localDate');
const localTimezone = document.getElementById('localTimezone');
const selectedLocation = document.getElementById('selectedLocation');
const selectedTime = document.getElementById('selectedTime');
const selectedDate = document.getElementById('selectedDate');
const selectedTimezoneElement = document.getElementById('selectedTimezone');
const popularCitiesContainer = document.getElementById('popularCities');
const timeDifferenceCard = document.getElementById('timeDifferenceCard');
const hoursDifference = document.getElementById('hoursDifference');
const nineAMTime = document.getElementById('nineAMTime');
const fivePMTime = document.getElementById('fivePMTime');

document.addEventListener('DOMContentLoaded', function() { initApp(); });

async function initApp() {
    currTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await loadTzData();
    popTzSelect();
    popPopCities();
    updateTimes();
    setInterval(updateTimes, 1000);
    addListeners();
}

async function loadTzData() {
    try {
        timezoneSelect.innerHTML = '<option value="">Loading...</option>';
        const res = await fetch('https://worldtimeapi.org/api/timezone');
        tzData = await res.json();
        tzData.sort();
    } catch {
        tzData = [
            'America/New_York', 'America/Los_Angeles', 'America/Chicago', 'America/Denver',
            'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Rome',
            'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Singapore', 'Asia/Dubai',
            'Australia/Sydney', 'Australia/Melbourne', 'Pacific/Auckland',
            'Africa/Cairo', 'Africa/Johannesburg', 'America/Sao_Paulo'
        ];
    }
}

function popTzSelect() {
    timezoneSelect.innerHTML = '<option value="">Choose a timezone...</option>';
    tzData.forEach(tz => {
        const o = document.createElement('option');
        o.value = tz;
        o.textContent = fmtTzName(tz);
        timezoneSelect.appendChild(o);
    });
}

function fmtTzName(tz) {
    const p = tz.split('/');
    return `${p[p.length-1].replace('_',' ')} (${p[0]})`;
}

function popPopCities() {
    popularCitiesContainer.innerHTML = '';
    popCities.forEach(c => {
        const col = document.createElement('div');
        col.className = 'col-6 col-md-3';
        const card = document.createElement('div');
        card.className = 'card popular-city-card h-100';
        card.onclick = () => selTzFn(c.timezone, c.name);
        const t = getTimeInTz(c.timezone);
        card.innerHTML = `<div class="card-body text-center p-3"><div class="popular-city-name">${c.name}</div><div class="popular-city-time">${t.time}</div><div class="popular-city-timezone">${c.country}</div></div>`;
        col.appendChild(card);
        popularCitiesContainer.appendChild(col);
    });
}

function addListeners() {
    searchInput.addEventListener('input', handleSearch);
    searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) handleSearch(); });
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) searchResults.style.display = 'none';
    });
    timezoneSelect.addEventListener('change', (e) => {
        if (e.target.value) selTzFn(e.target.value, fmtTzName(e.target.value));
        else {
            selTz = '';
            selectedLocation.textContent = 'Select a location';
            selectedTime.textContent = '--:--:--';
            selectedDate.textContent = '--';
            selectedTimezoneElement.textContent = '--';
            timeDifferenceCard.style.display = 'none';
        }
    });
}

function handleSearch() {
    const q = searchInput.value.trim().toLowerCase();
    if (q.length < 2) { searchResults.style.display = 'none'; return; }
    const res = tzData.filter(tz => fmtTzName(tz).toLowerCase().includes(q)).slice(0,10);
    showSearchRes(res);
}

function showSearchRes(res) {
    searchResults.innerHTML = '';
    if (!res.length) searchResults.innerHTML = '<div class="search-result-item text-muted">No results found</div>';
    else res.forEach(tz => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.textContent = fmtTzName(tz);
        item.onclick = () => { selTzFn(tz, fmtTzName(tz)); searchResults.style.display = 'none'; searchInput.value = ''; };
        searchResults.appendChild(item);
    });
    searchResults.style.display = 'block';
}

function selTzFn(tz, loc) {
    selTz = tz;
    selectedLocation.textContent = loc;
    timezoneSelect.value = tz;
    timeDifferenceCard.style.display = 'block';
    updateTimes();
}

function updateTimes() {
    const now = new Date();
    localTime.textContent = now.toLocaleTimeString('en-US', { hour12: false, timeZone: currTz });
    localDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: currTz });
    localTimezone.textContent = currTz.replace('_', ' ');
    if (selTz) {
        const selNow = new Date();
        selectedTime.textContent = selNow.toLocaleTimeString('en-US', { hour12: false, timeZone: selTz });
        selectedDate.textContent = selNow.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: selTz });
        selectedTimezoneElement.textContent = selTz.replace('_', ' ');
        updateDiff();
    }
    updatePopCitiesTimes();
}

function updateDiff() {
    if (!selTz) return;
    const now = new Date();
    const localOffset = now.getTimezoneOffset();
    const selOffset = getTzOffset(selTz);
    const diffH = (selOffset - localOffset) / 60;
    hoursDifference.textContent = diffH === 0 ? 'Same time' : (diffH > 0 ? `${diffH} hours ahead` : `${Math.abs(diffH)} hours behind`);
    const nineAM = new Date(now); nineAM.setHours(9,0,0,0);
    const fivePM = new Date(now); fivePM.setHours(17,0,0,0);
    const nineAMSel = new Date(nineAM.getTime() + (diffH * 60 * 60 * 1000));
    const fivePMSel = new Date(fivePM.getTime() + (diffH * 60 * 60 * 1000));
    nineAMTime.textContent = nineAMSel.toLocaleTimeString('en-US', { hour12: false });
    fivePMTime.textContent = fivePMSel.toLocaleTimeString('en-US', { hour12: false });
}

function getTzOffset(tz) {
    try {
        const now = new Date();
        const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' });
        const parts = fmt.formatToParts(now);
        const tzPart = parts.find(p => p.type === 'timeZoneName');
        if (!tzPart) return now.getTimezoneOffset();
        const match = tzPart.value.match(/([+-]\d{2})(\d{2})?/);
        if (!match) return now.getTimezoneOffset();
        const h = parseInt(match[1], 10);
        const m = match[2] ? parseInt(match[2], 10) : 0;
        return -(h * 60 + m);
    } catch { return now.getTimezoneOffset(); }
}

function updatePopCitiesTimes() {
    document.querySelectorAll('.popular-city-card').forEach((card, i) => {
        const t = getTimeInTz(popCities[i].timezone);
        card.querySelector('.popular-city-time').textContent = t.time;
    });
}

function getTimeInTz(tz) {
    const d = new Date();
    return {
        time: d.toLocaleTimeString('en-US', { hour12: false, timeZone: tz })
    };
}

function getLoggedInUser() {
    return JSON.parse(localStorage.getItem('loggedInUser'));
}

function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

if (!getLoggedInUser()) window.location.href = 'login.html';

window.addEventListener('DOMContentLoaded', function() {
    const user = getLoggedInUser();
    if (user) {
        const header = document.querySelector('header');
        if (header) {
            const logoutDiv = document.createElement('div');
            logoutDiv.style.textAlign = 'right';
            logoutDiv.innerHTML = `<span class="me-2">Welcome, <b>${user.name}</b></span><button class="btn btn-outline-danger btn-sm" id="logoutBtn">Logout</button>`;
            header.appendChild(logoutDiv);
            document.getElementById('logoutBtn').onclick = logout;
        }
    }
}); 