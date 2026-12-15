import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Response interceptor for consistent error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let normalizedError = {
      message: 'An unexpected error occurred. Please try again.',
      status: error.response?.status || 500,
      details: null,
    }

    if (error.response) {
      normalizedError.details = error.response.data
      normalizedError.message =
        error.response.data?.detail ||
        error.response.data?.message ||
        `Request failed with status ${error.response.status}`
    } else if (error.request) {
      normalizedError.message =
        'Backend server unreachable. Please verify the backend is running on port 8000.'
      normalizedError.status = 503
    }

    return Promise.reject(normalizedError)
  }
)

export const systemApi = {
  getHealth: () => apiClient.get('/health'),
  getReady: () => apiClient.get('/ready'),
  getReadiness: () => apiClient.get('/ready'),
}

export const cropsApi = {
  list: (season) => apiClient.get('/crops', { params: season ? { season } : {} }),
  getById: (id) => apiClient.get(`/crops/${id}`),
}

export const marketsApi = {
  list: (params) => apiClient.get('/markets', { params }),
  getSoil: (marketId) => apiClient.get('/soil', { params: marketId ? { market_id: marketId } : {} }),
}

export const pricesApi = {
  getHistory: (cropId, marketId, page = 1, limit = 100) =>
    apiClient.get('/prices/history', {
      params: { crop_id: cropId, market_id: marketId, page, limit },
    }),
  compare: (cropId, date, state) =>
    apiClient.get('/prices/compare', {
      params: { crop_id: cropId, ...(date ? { date } : {}), ...(state ? { state } : {}) },
    }),
}

export const forecastApi = {
  predict: (data) => apiClient.post('/predict', data),
  getTrajectory: (data) => apiClient.post('/predict/trajectory', data),
  getHistory: (params) => apiClient.get('/predictions', { params }),
  getReport: (id, format = 'json') =>
    apiClient.get(`/reports/predictions/${id}`, {
      params: { format },
      ...(format === 'csv' ? { responseType: 'blob' } : {}),
    }),
}

export const recommendationApi = {
  recommend: (data) => apiClient.post('/recommend', data),
}

export const analyticsApi = {
  getWeather: (marketId, limit = 90) =>
    apiClient.get('/weather', { params: { market_id: marketId, limit } }),
  getWeatherHistory: (marketId, limit = 90) =>
    apiClient.get('/weather', { params: { market_id: marketId, limit } }),
  getSoilData: (marketId) =>
    apiClient.get('/soil', { params: marketId ? { market_id: marketId } : {} }),
  getSoil: (marketId) =>
    apiClient.get('/soil', { params: marketId ? { market_id: marketId } : {} }),
  getDemand: (cropId, marketId, limit = 90) =>
    apiClient.get('/demand', { params: { crop_id: cropId, market_id: marketId, limit } }),
  getCosts: (cropId, marketId, season = 'Kharif') =>
    apiClient.get('/costs', { params: { crop_id: cropId, market_id: marketId, season } }),
  calculateProfit: (data) => apiClient.post('/profit', data),
  simulateScenario: (data) => apiClient.post('/scenarios', data),
  calculateRisk: (data) => apiClient.post('/risk', data),
  getDashboard: (marketId = 1) => apiClient.get('/dashboard', { params: { market_id: marketId } }),
  getModelMetrics: () => apiClient.get('/model/metrics'),
}

export default apiClient
