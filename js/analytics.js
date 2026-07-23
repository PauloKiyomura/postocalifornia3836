/* ==========================================================================
   POSTO CALIFÓRNIA 3836 — CLIENT ANALYTICS & EVENT TRACKER
   ========================================================================== */

const ANALYTICS_STORAGE_KEY = 'california3836_analytics_data';

function getTodayKey() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function getAnalyticsData() {
  try {
    const data = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {}
  
  const todayKey = getTodayKey();
  return {
    totalViews: 0,
    totalPhoneClicks: 0,
    totalMapClicks: 0,
    totalClubSignups: 0,
    daily: {
      [todayKey]: { views: 0, phoneClicks: 0, mapClicks: 0, clubSignups: 0 }
    },
    recentEvents: []
  };
}

function saveAnalyticsData(data) {
  try {
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(data));
    // Broadcast analytics update to admin panel if open
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('california3836_analytics_channel');
      channel.postMessage('analytics_updated');
    }
  } catch (e) {}
}

function trackEvent(eventType, metadata = {}) {
  const data = getAnalyticsData();
  const todayKey = getTodayKey();

  if (!data.daily[todayKey]) {
    data.daily[todayKey] = { views: 0, phoneClicks: 0, mapClicks: 0, clubSignups: 0 };
  }

  const timestamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (eventType === 'page_view') {
    data.totalViews++;
    data.daily[todayKey].views++;
  } else if (eventType === 'phone_click') {
    data.totalPhoneClicks++;
    data.daily[todayKey].phoneClicks++;
    data.recentEvents.unshift({ type: '📞 Ligação Direta', detail: '(17) 3836-1000', time: timestamp });
  } else if (eventType === 'map_click') {
    data.totalMapClicks++;
    data.daily[todayKey].mapClicks++;
    data.recentEvents.unshift({ type: '📍 Consulta ao Mapa', detail: 'Cosmorama SP', time: timestamp });
  } else if (eventType === 'club_signup') {
    data.totalClubSignups++;
    data.daily[todayKey].clubSignups++;
    data.recentEvents.unshift({ type: '👥 Cadastro no Clube VIP', detail: metadata.name || 'Cliente', time: timestamp });
  }

  // Keep only 20 recent log events
  if (data.recentEvents.length > 20) {
    data.recentEvents = data.recentEvents.slice(0, 20);
  }

  saveAnalyticsData(data);
}

document.addEventListener('DOMContentLoaded', () => {
  // Track page view
  trackEvent('page_view');

  // Track phone clicks
  document.querySelectorAll('a[href^="tel:"]').forEach(phoneLink => {
    phoneLink.addEventListener('click', () => {
      trackEvent('phone_click');
    });
  });

  // Track location & map clicks
  document.querySelectorAll('a[href="#localizacao"], .location-info-card, iframe[src*="google"]').forEach(mapItem => {
    mapItem.addEventListener('click', () => {
      trackEvent('map_click');
    });
  });

  // Track Club Signups
  const clubForm = document.getElementById('clubForm');
  if (clubForm) {
    clubForm.addEventListener('submit', () => {
      const nameInput = document.getElementById('clubName');
      trackEvent('club_signup', { name: nameInput ? nameInput.value : 'Cliente' });
    });
  }
});
