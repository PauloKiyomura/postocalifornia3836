/* ==========================================================================
   POSTO CALIFÓRNIA 3836 — PUBLIC FUEL PRICE DISPLAY ENGINE (REALTIME SYNC)
   ========================================================================== */

const DEFAULT_PRICES = {
  showNumeric: true,
  lastUpdated: new Date().toLocaleDateString('pt-BR') + ' às 08:30',
  fuels: {
    gasolina_comum: "5.79",
    gasolina_aditivada: "5.99",
    etanol: "3.89",
    diesel_s10: "5.49"
  }
};

class PublicFuelPriceEngine {
  constructor() {
    this.storageKey = 'california3836_fuel_prices';
    this.channelName = 'california3836_price_channel';
    this.lastRenderedJson = "";
    this.init();
  }

  loadPrices() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Erro ao carregar preços:', e);
    }
    return { ...DEFAULT_PRICES };
  }

  formatCurrency(value) {
    const num = parseFloat(value);
    if (isNaN(num)) return 'Consulte no posto';
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  render() {
    const prices = this.loadPrices();
    const currentJson = JSON.stringify(prices);

    // Skip if unchanged to prevent unnecessary DOM flash
    if (this.lastRenderedJson === currentJson) return;
    this.lastRenderedJson = currentJson;

    const { showNumeric, fuels, lastUpdated } = prices;

    Object.keys(fuels).forEach(fuelId => {
      const container = document.getElementById(`price-${fuelId}`);
      if (!container) return;

      if (showNumeric && fuels[fuelId]) {
        const formatted = this.formatCurrency(fuels[fuelId]);
        container.innerHTML = `
          <div class="price-numeric-badge">
            <span class="price-val">${formatted}</span>
            <span class="price-unit">/ litro</span>
          </div>
          <div class="price-updated-tag">Atualizado em ${lastUpdated}</div>
        `;
      } else {
        container.innerHTML = `
          <span class="fuel-price-text">Preço atualizado diariamente no totem</span>
        `;
      }

      container.classList.add('price-flash');
      setTimeout(() => container.classList.remove('price-flash'), 800);
    });
  }

  init() {
    this.render();

    // 1. Listen for storage changes
    window.addEventListener('storage', (e) => {
      if (e.key === this.storageKey) {
        this.render();
      }
    });

    // 2. Listen for BroadcastChannel messages
    try {
      if ('BroadcastChannel' in window) {
        const channel = new BroadcastChannel(this.channelName);
        channel.onmessage = (event) => {
          if (event.data === 'price_updated') {
            this.render();
          }
        };
      }
    } catch (err) {}

    // 3. Periodic automatic check every 1.5 seconds
    setInterval(() => {
      this.render();
    }, 1500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.publicFuelPriceEngine = new PublicFuelPriceEngine();
});
