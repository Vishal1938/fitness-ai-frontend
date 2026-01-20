// src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8060';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 300000, // 5 minutes timeout for AI responses
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ==================== Fitness AI APIs ====================

export const fitnessAPI = {
  // Ask a fitness question
  askQuestion: async (question, conversationId = null) => {
    const params = { question };
    if (conversationId) {
      params.conversationId = conversationId;
    }
    const response = await apiClient.get('/api/fitness/ask', { params });
    return response.data;
  },

  // Generate workout plan
  generateWorkoutPlan: async (data) => {
    const response = await apiClient.post('/api/fitness/workout-plan', data);
    return response.data;
  },

  // Generate workout plan as PDF
  generateWorkoutPlanPDF: async (data, fileName = null) => {
    const params = fileName ? { fileName } : {};
    const response = await apiClient.post('/api/fitness/workout-plan-pdf', data, { params });
    return response.data;
  },

  // Generate meal plan
  generateMealPlan: async (data) => {
    const response = await apiClient.post('/api/fitness/meal-plan', data);
    return response.data;
  },

  // Generate meal plan as PDF
  generateMealPlanPDF: async (data, fileName = null) => {
    const params = fileName ? { fileName } : {};
    const response = await apiClient.post('/api/fitness/meal-plan-pdf', data, { params });
    return response.data;
  },

  // Generate complete fitness plan
  generateCompletePlan: async (data) => {
    const response = await apiClient.post('/api/fitness/complete-plan', data);
    return response.data;
  },

  // Generate complete plan with PDF
  generateCompletePlanPDF: async (data, fileName = null) => {
    const params = fileName ? { fileName } : {};
    const response = await apiClient.post('/api/fitness/complete-plan-pdf', data, { params });
    return response.data;
  },

  // Get exercise form tips
  getExerciseForm: async (exerciseName) => {
    const response = await apiClient.post('/api/fitness/exercise-form', {
      exerciseName,
    });
    return response.data;
  },

  // Get exercise form tips as PDF
  getExerciseFormPDF: async (exerciseName, fileName = null) => {
    const params = fileName ? { fileName } : {};
    const response = await apiClient.post('/api/fitness/exercise-form-pdf', 
      { exerciseName }, 
      { params }
    );
    return response.data;
  },

  // Get supplement advice
  getSupplementAdvice: async (goal, dietType) => {
    const response = await apiClient.post('/api/fitness/supplements', {
      goal,
      dietType,
    });
    return response.data;
  },

  // Clear conversation history
  clearConversation: async (conversationId) => {
    const response = await apiClient.delete(`/api/fitness/conversation/${conversationId}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await apiClient.get('/api/fitness/health');
    return response.data;
  },
};

// ==================== Scheduler APIs ====================

export const schedulerAPI = {
  // Schedule a report
  scheduleReport: async (data) => {
    const response = await apiClient.post('/api/scheduler/schedule', data);
    return response.data;
  },

  // Get all schedules
  getAllSchedules: async () => {
    const response = await apiClient.get('/api/scheduler/schedules');
    return response.data;
  },

  // Get specific schedule
  getSchedule: async (scheduleId) => {
    const response = await apiClient.get(`/api/scheduler/schedule/${scheduleId}`);
    return response.data;
  },

  // Get schedule status
  getScheduleStatus: async (scheduleId) => {
    const response = await apiClient.get(`/api/scheduler/schedule/${scheduleId}/status`);
    return response.data;
  },

  // Cancel schedule
  cancelSchedule: async (scheduleId) => {
    const response = await apiClient.delete(`/api/scheduler/schedule/${scheduleId}`);
    return response.data;
  },
};

// ==================== WhatsApp APIs ====================

export const whatsappAPI = {
  // Check WhatsApp status
  getStatus: async () => {
    const response = await apiClient.get('/api/whatsapp/status');
    return response.data;
  },

  // Send test message
  sendTestMessage: async (phoneNumber, message) => {
    const response = await apiClient.post('/api/whatsapp/test-message', null, {
      params: { phoneNumber, message },
    });
    return response.data;
  },

  // Send test document
  sendTestDocument: async (phoneNumber, pdfPath, caption) => {
    const response = await apiClient.post('/api/whatsapp/test-document', null, {
      params: { phoneNumber, pdfPath, caption },
    });
    return response.data;
  },

  // Send fitness plan
  sendFitnessPlan: async (phoneNumber, reportName, pdfPath) => {
    const response = await apiClient.post('/api/whatsapp/send-fitness-plan', null, {
      params: { phoneNumber, reportName, pdfPath },
    });
    return response.data;
  },
};

// ==================== Health Check ====================

export const healthAPI = {
  checkHealth: async () => {
    const response = await apiClient.get('/api/fitness/health');
    return response.data;
  },
};

export default apiClient;