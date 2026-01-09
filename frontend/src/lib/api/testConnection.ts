import axios from './axios';

export const testAPIConnection = async () => {
    try {
        console.log('Testing API connection...');
        console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);

        // Test CORS preflight
        const preflightResponse = await fetch(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api', {
            method: 'OPTIONS',
            credentials: 'include',
        });

        console.log('Preflight Response:', {
            status: preflightResponse.status,
            headers: Object.fromEntries(preflightResponse.headers.entries()),
        });

        // Test actual API call
        const response = await axios.get('/health');

        console.log('API Connection Test Successful:', {
            status: response.status,
            data: response.data,
            headers: response.headers,
        });

        return {
            success: true,
            data: response.data,
        };
    } catch (error: any) {
        console.error('API Connection Test Failed:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
            headers: error.response?.headers,
            config: error.config,
        });

        return {
            success: false,
            error: error.message,
            details: error.response?.data,
        };
    }
};

export const checkCorsHeaders = async () => {
    try {
        const response = await fetch(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/health', {
            method: 'GET',
            credentials: 'include',
        });

        const headers = Object.fromEntries(response.headers.entries());

        console.log('CORS Headers Check:', {
            status: response.status,
            headers,
            'access-control-allow-origin': headers['access-control-allow-origin'],
            'access-control-allow-credentials': headers['access-control-allow-credentials'],
        });

        return headers;
    } catch (error) {
        console.error('CORS Headers Check Failed:', error);
        return null;
    }
};