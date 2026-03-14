class TiendanubeClient {
  constructor({accessToken, storeId, rateLimitPerMin = 40, axios}){
    this.accessToken = accessToken;
    this.storeId = storeId;
    this.rateLimitPerMin = rateLimitPerMin;
    this.axios = axios || require('axios');
    this.baseUrl = `https://api.tiendanube.com/v1/${this.storeId}`;
    this.minInterval = Math.floor(60000 / this.rateLimitPerMin);
    this._lastRequestAt = 0;
  }

  async _throttle(){
    const now = Date.now();
    const elapsed = now - this._lastRequestAt;
    if(elapsed < this.minInterval){
      await new Promise(r=>setTimeout(r, this.minInterval - elapsed));
    }
    this._lastRequestAt = Date.now();
  }

  async _request(path, params = {}, retries = 0){
    await this._throttle();
    const url = `${this.baseUrl}${path}`;
    try{
      const res = await this.axios.get(url, {
        params,
        headers: { Authorization: `bearer ${this.accessToken}` }
      });
      return res.data;
    }catch(err){
      const status = err?.response?.status;
      if(status === 429 && retries < 6){
        const backoff = Math.pow(2, retries) * 1000 + Math.random()*1000;
        await new Promise(r=>setTimeout(r, backoff));
        return this._request(path, params, retries+1);
      }
      throw err;
    }
  }

  async getOrders(dateFrom, dateTo, page = 1, per_page = 50){
    const params = {
      created_at_min: dateFrom,
      created_at_max: dateTo,
      page,
      per_page
    };
    return this._request('/orders', params);
  }

  async getProducts(page = 1, per_page = 50){
    return this._request('/products', { page, per_page });
  }

  async getOrderItems(orderId){
    return this._request(`/orders/${orderId}/items`);
  }

  // Helpers to fetch all pages
  async getAllOrders(dateFrom, dateTo){
    let page = 1;
    const per_page = 50;
    let collected = [];
    while(true){
      const data = await this.getOrders(dateFrom, dateTo, page, per_page);
      if(Array.isArray(data) && data.length > 0){
        collected = collected.concat(data);
        if(data.length < per_page) break;
        page++;
      }else break;
    }
    return collected;
  }

  async getAllProducts(){
    let page = 1;
    const per_page = 50;
    let collected = [];
    while(true){
      const data = await this.getProducts(page, per_page);
      if(Array.isArray(data) && data.length > 0){
        collected = collected.concat(data);
        if(data.length < per_page) break;
        page++;
      }else break;
    }
    return collected;
  }
}

module.exports = TiendanubeClient;
