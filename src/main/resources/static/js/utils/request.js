/**
 * API 请求封装层
 * 职责：统一管理接口请求，处理异常和响应
 */
const Api = {
  // 基础配置
  baseUrl: '',
  headers: {
    'Content-Type': 'application/json'
  },

  /**
   * 通用请求封装
   * @param {string} url - 请求地址
   * @param {object} options - fetch配置
   * @returns {Promise<any>} 响应数据
   */
  async request(url, options = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${url}`, {
        headers: this.headers,
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP错误: ${response.status} ${response.statusText}`);
      }

      // 处理空响应（如DELETE请求）
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      return null;
    } catch (error) {
      // 统一异常处理
      let errorMsg = '请求失败: ' + error.message;
      if (error.message.includes('Failed to fetch')) {
        errorMsg = '网络连接错误，请检查API服务器是否正常';
      } else if (error.message.includes('HTTP错误: 404')) {
        errorMsg = '接口不存在，请检查后端配置';
      } else if (error.message.includes('HTTP错误: 500')) {
        errorMsg = '服务器内部错误，请联系管理员';
      }
      throw new Error(errorMsg);
    }
  },

//  // 产品相关接口
//  product: {
//    /** 创建产品 */
//    create(data) {
//      return Api.request('/api/products', { method: 'POST', body: JSON.stringify(data) });
//    },
//    /** 更新产品 */
//    update(id, data) {
//      return Api.request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
//    },
//    /** 删除产品 */
//    delete(id) {
//      return Api.request(`/api/products/${id}`, { method: 'DELETE' });
//    }
//  },

  // 解决方案相关接口
  solution: {
    /** 创建解决方案 */
    create(data) {
      return Api.request('/api/solutions', { method: 'POST', body: JSON.stringify(data) });
    },
    /** 更新解决方案 */
    update(id, data) {
      return Api.request(`/api/solutions/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    },
    /** 删除解决方案 */
    delete(id) {
      return Api.request(`/api/solutions/${id}`, { method: 'DELETE' });
    }
  },

  // 模拟API状态检查
  checkApiStatus() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(Math.random() > 0.1); // 90% 成功率
      }, 300);
    });
  }
};