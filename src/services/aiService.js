// AI Service - handles all AI API calls with rotation, fallback, and error handling

const DEFAULT_TIMEOUT = 30000;

class AIService {
  constructor() {
    this.loadConfig();
  }

  loadConfig() {
    try {
      const stored = localStorage.getItem('ai_api_configs');
      this.configs = stored ? JSON.parse(stored) : [];
      const bindings = localStorage.getItem('ai_function_bindings');
      this.functionBindings = bindings ? JSON.parse(bindings) : {};
    } catch {
      this.configs = [];
      this.functionBindings = {};
    }
  }

  saveConfig() {
    localStorage.setItem('ai_api_configs', JSON.stringify(this.configs));
    localStorage.setItem('ai_function_bindings', JSON.stringify(this.functionBindings));
  }

  addApi(config) {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    const newConfig = { id, ...config, active: true, createdAt: Date.now() };
    this.configs.push(newConfig);
    this.saveConfig();
    return newConfig;
  }

  updateApi(id, updates) {
    const idx = this.configs.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.configs[idx] = { ...this.configs[idx], ...updates };
      this.saveConfig();
    }
    return this.configs[idx];
  }

  deleteApi(id) {
    this.configs = this.configs.filter(c => c.id !== id);
    this.saveConfig();
  }

  getApis() {
    this.loadConfig();
    return this.configs;
  }

  getActiveApis() {
    return this.configs.filter(c => c.active);
  }

  bindFunction(functionName, apiId) {
    this.functionBindings[functionName] = apiId;
    this.saveConfig();
  }

  getApiForFunction(functionName) {
    this.loadConfig();
    const boundId = this.functionBindings[functionName];
    if (boundId) {
      const bound = this.configs.find(c => c.id === boundId && c.active);
      if (bound) return bound;
    }
    const defaultApi = this.configs.find(c => c.isDefault && c.active);
    if (defaultApi) return defaultApi;
    return this.configs.find(c => c.active);
  }

  async callApi(config, messages, options = {}) {
    const { temperature = 0.7, maxTokens = 2048, stream = false } = options;
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeout || DEFAULT_TIMEOUT);

    try {
      const response = await fetch(config.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages,
          temperature,
          max_tokens: maxTokens,
          stream,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API Error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || '';
    } catch (error) {
      clearTimeout(timeout);
      if (error.name === 'AbortError') {
        throw new Error('请求超时，请检查网络连接或 API 配置');
      }
      throw error;
    }
  }

  async chat(messages, functionName = 'default', options = {}) {
    this.loadConfig();
    const activeApis = this.getActiveApis();
    
    if (activeApis.length === 0) {
      throw new Error('没有可用的 API 接口，请先在 API 管理中心添加接口');
    }

    // Try bound API first
    const primaryApi = this.getApiForFunction(functionName);
    if (primaryApi) {
      try {
        return await this.callApi(primaryApi, messages, options);
      } catch (error) {
        console.warn(`Primary API failed: ${error.message}`);
        // Fallback to other APIs
        for (const api of activeApis) {
          if (api.id !== primaryApi.id) {
            try {
              return await this.callApi(api, messages, options);
            } catch (fallbackError) {
              console.warn(`Fallback API ${api.name} failed: ${fallbackError.message}`);
            }
          }
        }
        throw error;
      }
    }

    throw new Error('没有可用的 API 接口');
  }

  async testConnection(config) {
    try {
      const result = await this.callApi(config, [
        { role: 'user', content: 'Hello, this is a test. Reply with "OK".' }
      ], { timeout: 15000, maxTokens: 10 });
      return { success: true, message: result };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

export const aiService = new AIService();
export default aiService;
