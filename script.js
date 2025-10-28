// Helper: Haversine distance (km)
function haversine(lat1, lon1, lat2, lon2){
  function toRad(deg){ return deg * Math.PI / 180; }
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.querySelector('.search-bar');
  const cards = Array.from(document.querySelectorAll('.card'));
  const form = document.querySelector('.contact-form form');
  const locateBtn = document.getElementById('locateBtn');
  const darkToggle = document.getElementById('darkToggle');
  const catButtons = document.querySelectorAll('.cat-btn');
  let userCoords = null;

  // Search filter
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase();
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(query) ? 'block' : 'none';
    });
  });

  // Category filter
  function setCategory(cat){
    catButtons.forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
    cards.forEach(card => {
      const cardCat = card.dataset.category || 'all';
      card.style.display = (cat === 'all' || cardCat === cat) ? 'block' : 'none';
    });
    // Re-apply search filter so both work together
    const ev = new Event('input');
    searchInput.dispatchEvent(ev);
  }

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => setCategory(btn.dataset.cat));
  });

  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('✅ Thank you! Your suggestion has been submitted.');
    form.reset();
  });

  // Dark mode toggle
  function applyTheme(theme){
    if(theme === 'dark'){
      document.documentElement.setAttribute('data-theme', 'dark');
      darkToggle.textContent = '☀️';
      darkToggle.setAttribute('aria-pressed', 'true');
      localStorage.setItem('theme','dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      darkToggle.textContent = '🌙';
      darkToggle.setAttribute('aria-pressed', 'false');
      localStorage.setItem('theme','light');
    }
  }
  // init theme
  const saved = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(saved);

  darkToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  });

  // Highlight card on hover (added subtle border)
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.border = '2px solid var(--primary)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.border = 'none';
    });
  });

  // Geolocation: compute distances and sort cards by distance
  function updateDistances(lat, lon){
    userCoords = {lat, lon};
    cards.forEach(card => {
      const lat2 = parseFloat(card.dataset.lat);
      const lon2 = parseFloat(card.dataset.lon);
      if(!isNaN(lat2) && !isNaN(lon2)){
        const d = haversine(lat, lon, lat2, lon2);
        const p = card.querySelector('.distance');
        p.textContent = `Approx: ${d.toFixed(2)} km away`;
      }
    });
    // sort cards in DOM by distance (cards with distance first)
    const container = document.querySelector('main');
    const sorted = cards.slice().sort((a,b) => {
      const da = parseFloat(a.querySelector('.distance').textContent.replace(/[^0-9.]/g,'')) || 9999;
      const db = parseFloat(b.querySelector('.distance').textContent.replace(/[^0-9.]/g,'')) || 9999;
      return da - db;
    });
    sorted.forEach(n => container.appendChild(n));
  }

  function handleGeoSuccess(pos){
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    updateDistances(lat, lon);
    locateBtn.textContent = '📍 Location used';
    locateBtn.disabled = true;
  }

  function handleGeoError(err){
    console.warn('Geolocation error:', err);
    alert('⚠️ Could not get your location. Please allow location access or try again.');
  }

  locateBtn.addEventListener('click', () => {
    if(!navigator.geolocation){
      alert('⚠️ Geolocation is not supported by your browser.');
      return;
    }
    locateBtn.textContent = '⏳ Finding...';
    navigator.geolocation.getCurrentPosition(handleGeoSuccess, handleGeoError, {enableHighAccuracy: true, timeout:10000});
  });

  // Progressive enhancement: if user grants immediately, try once
  if(navigator.permissions){
    navigator.permissions.query({name:'geolocation'}).then(res => {
      if(res.state === 'granted'){
        navigator.geolocation.getCurrentPosition(handleGeoSuccess, () => {}, {enableHighAccuracy:true});
      }
    }).catch(()=>{});
  }
});
