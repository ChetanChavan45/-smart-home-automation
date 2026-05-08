import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create a centralized Axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Centralized error handler
const handleRequest = async (request) => {
    try {
        const response = await request();
        return response.data;
    } catch (error) {
        console.error("API Error:", error.response?.data || error.message);
        throw error;
    }
};

export const getDevices = () => handleRequest(() => apiClient.get('/devices'));

export const updateDevice = (deviceId, state) => handleRequest(() => 
    apiClient.post(`/devices/${deviceId}/control`, { state })
);

export const getRules = () => handleRequest(() => apiClient.get('/rules'));

export const createRule = (rule) => handleRequest(() => 
    apiClient.post('/rules', rule)
);

export const deleteRule = (ruleId) => handleRequest(() => 
    apiClient.delete(`/rules/${ruleId}`)
);

export const simulateTrigger = (deviceId, state) => handleRequest(() => 
    apiClient.post(`/simulate-trigger/${deviceId}`, { state })
);

export const simulateTime = (minutes) => handleRequest(() => 
    apiClient.post(`/simulate-time?minutes=${minutes}`)
);

export const undoAction = () => handleRequest(() => apiClient.post('/undo'));

export const getDeviceHistory = (deviceId) => handleRequest(() => 
    apiClient.get(`/devices/${deviceId}/history`)
);

