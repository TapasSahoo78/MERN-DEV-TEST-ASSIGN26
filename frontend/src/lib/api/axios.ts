import axios from 'axios';

// Create axios instance with default configuration
const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true, // IMPORTANT: This sends cookies with requests
    timeout: 30000, // 30 seconds timeout
});

// Request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        // Add auth token to headers if it exists
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // For debugging
        if (process.env.NODE_ENV === 'development') {
            console.log('API Request:', {
                url: config.url,
                method: config.method,
                headers: config.headers,
                data: config.data,
            });
        }

        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        // For debugging
        if (process.env.NODE_ENV === 'development') {
            console.log('API Response:', {
                url: response.config.url,
                status: response.status,
                data: response.data,
            });
        }

        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Log error for debugging
        console.error('API Error:', {
            url: originalRequest?.url,
            status: error.response?.status,
            message: error.message,
            response: error.response?.data,
        });

        // Handle 401 Unauthorized errors (token expired)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh token
                const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

                if (refreshToken) {
                    const response = await axios.post(
                        `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
                        { refreshToken },
                        { withCredentials: true }
                    );

                    const { access } = response.data.data;

                    // Store new token
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('token', access);
                    }

                    // Update the original request with new token
                    originalRequest.headers.Authorization = `Bearer ${access}`;

                    // Retry the original request
                    return axiosInstance(originalRequest);
                }
            } catch (refreshError) {
                console.error('Token refresh failed:', refreshError);

                // Clear tokens and redirect to login
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    window.location.href = '/login';
                }
            }
        }

        // Handle network errors
        if (!error.response) {
            console.error('Network error:', error.message);
            return Promise.reject({
                message: 'Network error. Please check your internet connection.',
                isNetworkError: true,
            });
        }

        // Handle specific error codes
        switch (error.response.status) {
            case 403:
                console.error('Forbidden access');
                break;
            case 404:
                console.error('Resource not found');
                break;
            case 500:
                console.error('Server error');
                break;
        }

        return Promise.reject(error);
    }
);

// Helper functions
export const setAuthToken = (token: string | null) => {
    if (token) {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axiosInstance.defaults.headers.common['Authorization'];
    }
};

export const clearAuthToken = () => {
    delete axiosInstance.defaults.headers.common['Authorization'];
};

export default axiosInstance;