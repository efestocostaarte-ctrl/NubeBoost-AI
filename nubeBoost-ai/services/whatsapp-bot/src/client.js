const axios = require('axios');
let Twilio;
try{ Twilio = require('twilio'); }catch(e){ /* optional */ }

class WhatsAppClient {
  constructor(config = {}){
    this.provider = process.env.WHATSAPP_PROVIDER || config.provider || 'twilio';
    this.twilioClient = null;
    if(this.provider === 'twilio' && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN){
      this.twilioClient = Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
    this.metaToken = process.env.META_ACCESS_TOKEN || null;
    this.metaPhoneId = process.env.META_PHONE_NUMBER_ID || null;
  }

  async sendMessage(to, text){
    if(this.provider === 'twilio' && this.twilioClient){
      return this.twilioClient.messages.create({ from: process.env.TWILIO_WHATSAPP_NUMBER, to, body: text });
    }
    if(this.provider === 'meta' && this.metaToken && this.metaPhoneId){
      const url = `https://graph.facebook.com/v18.0/${this.metaPhoneId}/messages`;
      return axios.post(url, { messaging_product: 'whatsapp', to, text: { body: text } }, { headers: { Authorization: `Bearer ${this.metaToken}` } });
    }
    // fallback to logging
    console.log(`[WhatsAppClient] sendMessage to=${to} text=${text}`);
    return { ok: true };
  }

  async sendTemplate(to, templateName, params = {}){
    // Template sending simplified; in production format per provider
    const text = `TEMPLATE:${templateName} ${JSON.stringify(params)}`;
    return this.sendMessage(to, text);
  }
}

module.exports = WhatsAppClient;
