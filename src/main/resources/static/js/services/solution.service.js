import { ApiService } from './api.js';
import { API_CONFIG } from '../config.js';
import { Solution } from '../models/solution.model.js';

export class SolutionService {
    // 获取解决方案列表
    static async getSolutions(page = 1, size = API_CONFIG.DEFAULT_PAGE_SIZE, search = '') {
        let endpoint = `${API_CONFIG.ENDPOINTS.SOLUTIONS}?page=${page}&size=${size}`;
        if (search) {
            endpoint += `&search=${encodeURIComponent(search)}`;
        }

        const data = await ApiService.request(endpoint);

        if (Array.isArray(data)) {
            return {
                solutions: data.map(item => Solution.fromApiData(item)),
                totalSolutions: data.length,
                totalPages: Math.ceil(data.length / size)
            };
        } else {
            return {
                solutions: (data.content || []).map(item => Solution.fromApiData(item)),
                totalSolutions: data.totalElements || 0,
                totalPages: data.totalPages || Math.ceil((data.totalElements || 0) / size)
            };
        }
    }

    // 获取单个解决方案
    static async getSolution(id) {
        const data = await ApiService.request(`${API_CONFIG.ENDPOINTS.SOLUTIONS}/${id}`);
        return Solution.fromApiData(data);
    }

    // 创建解决方案
    static async createSolution(solutionData) {
        const solution = new Solution(solutionData);
        const validation = solution.validate();

        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }

        const formData = new FormData();
        const apiData = solution.toApiData();

        Object.keys(apiData).forEach(key => {
            formData.append(key, apiData[key]);
        });

        const data = await ApiService.request(API_CONFIG.ENDPOINTS.SOLUTIONS, {
            method: 'POST',
            body: formData
        });

        return Solution.fromApiData(data);
    }

    // 更新解决方案
    static async updateSolution(id, solutionData) {
        const solution = new Solution({ ...solutionData, id });
        const validation = solution.validate();

        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }

        const formData = new FormData();
        const apiData = solution.toApiData();

        Object.keys(apiData).forEach(key => {
            formData.append(key, apiData[key]);
        });

        const data = await ApiService.request(`${API_CONFIG.ENDPOINTS.SOLUTIONS}/${id}`, {
            method: 'PUT',
            body: formData
        });

        return Solution.fromApiData(data);
    }

    // 删除解决方案
    static async deleteSolution(id) {
        return await ApiService.request(`${API_CONFIG.ENDPOINTS.SOLUTIONS}/${id}`, {
            method: 'DELETE'
        });
    }
}