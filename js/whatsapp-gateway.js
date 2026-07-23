/* ==========================================================================
   POSTO CALIFÓRNIA 3836 — REAL WHATSAPP & SMS GATEWAY ENGINE
   ========================================================================== */

const GATEWAY_CONFIG_KEY = 'california3836_gateway_config';

const DEFAULT_GATEWAY_CONFIG = {
  provider: 'whatsapp_web', // 'whatsapp_web', 'zapi', 'evolution', 'twilio'
  apiEndpoint: '',
  apiKey: '',
  instanceId: ''
};

function getGatewayConfig() {
  try {
    const saved = localStorage.getItem(GATEWAY_CONFIG_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return { ...DEFAULT_GATEWAY_CONFIG };
}

function saveGatewayConfig(cfg) {
  localStorage.setItem(GATEWAY_CONFIG_KEY, JSON.stringify(cfg));
}

function formatPhoneForWhatsApp(phone) {
  let clean = phone.replace(/\D/g, '');
  if (clean.length <= 11 && !clean.startsWith('55')) {
    clean = '55' + clean;
  }
  return clean;
}

async function dispatchWhatsAppMessage(phone, messageText) {
  const config = getGatewayConfig();
  const fullPhone = formatPhoneForWhatsApp(phone);

  // If external REST API is configured (Z-API, Evolution API, Twilio Webhook)
  if (config.apiEndpoint && config.apiKey) {
    try {
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
          'Client-Token': config.apiKey
        },
        body: JSON.stringify({
          phone: fullPhone,
          message: messageText,
          number: fullPhone,
          text: messageText
        })
      });
      if (response.ok) {
        return { success: true, method: 'api' };
      }
    } catch (err) {
      console.warn('Erro ao disparar via Gateway API, utilizando link direto WhatsApp:', err);
    }
  }

  // Fallback / Direct WhatsApp Link Dispatch
  const encodedMsg = encodeURIComponent(messageText);
  const waUrl = `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodedMsg}`;
  
  return { success: true, method: 'direct_url', url: waUrl };
}
