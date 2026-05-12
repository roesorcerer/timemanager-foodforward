// API service layer - backend-agnostic HTTP client
// This handles all HTTP requests
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/env';

console.log('[ApiService] Initializing with API_URL:', API_URL);

class ApiService {
  private client: AxiosInstance;
  private isInitialized: boolean = false; // Track initialization state to prevent premature usage

  constructor() {
    // Initialize HTTP client with base configuration
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Attach JWT token to every request
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        console.error('[API] Request failed:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );

    // Mark as initialized after all setup is complete
    this.isInitialized = true;
    console.log('[ApiService] Initialization completed');
  }

  // Check if service is ready before making requests
  // Used by: All HTTP methods to ensure apiService is properly initialized
  private ensureInitialized = (): void => {
    if (!this.isInitialized) {
      console.error('[ApiService] Service not initialized - check import timing');
      throw new Error('ApiService not properly initialized');
    }
  };

  // Generic GET request method
  // Used by: All fetch operations throughout the app
  get = async <T>(endpoint: string, params?: Record<string, any>): Promise<T> => {
    this.ensureInitialized();
    const response = await this.client.get<T>(endpoint, { params });
    return response.data;
  };

  // Generic POST request method
  // Used by: Clock in, clock out, manual entry creation
  post = async <T>(endpoint: string, data?: any): Promise<T> => {
    this.ensureInitialized(); 
    const response = await this.client.post<T>(endpoint, data);
    return response.data;
  };

  // Generic PUT request method
  // Used by: Updating existing time entries
  put = async <T>(endpoint: string, data?: any): Promise<T> => {
    this.ensureInitialized(); 
    const response = await this.client.put<T>(endpoint, data);
    return response.data;
  };

  // Generic PATCH request method
  // Used by: Partially updating resources (future feature)
  patch = async <T>(endpoint: string, data?: any): Promise<T> => {
    this.ensureInitialized();
    const response = await this.client.patch<T>(endpoint, data);
    return response.data;
  };

  // Generic DELETE request method
  // Used by: Deleting time entries (future feature)
  delete = async <T>(endpoint: string): Promise<T> => {
    this.ensureInitialized(); 
    const response = await this.client.delete<T>(endpoint);
    return response.data;
  };
}

const apiService = new ApiService();

// Export the fully initialized instance
export default apiService;

console.log('[ApiService] Export completed: apiService available:', typeof apiService);
