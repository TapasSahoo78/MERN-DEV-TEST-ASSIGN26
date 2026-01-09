'use client';

import { useState } from 'react';
import { testAPIConnection, checkCorsHeaders } from '@/lib/api/testConnection';

const TestCorsPage = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [headers, setHeaders] = useState<any>(null);

  const testConnection = async () => {
    setLoading(true);
    setResult(null);
    setHeaders(null);
    
    try {
      const corsHeaders = await checkCorsHeaders();
      setHeaders(corsHeaders);
      
      const testResult = await testAPIConnection();
      setResult(testResult);
    } catch (error) {
      setResult({ success: false, error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">CORS Debugging Tool</h1>
        
        <div className="mb-8 p-6 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Current Configuration</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Frontend URL</p>
              <p className="font-mono">{typeof window !== 'undefined' ? window.location.origin : 'Loading...'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">API URL</p>
              <p className="font-mono">{process.env.NEXT_PUBLIC_API_URL}</p>
            </div>
            <div>
              <p className="text-sm text-gray-6 00">NODE_ENV</p>
              <p className="font-mono">{process.env.NODE_ENV}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Token in localStorage</p>
              <p className="font-mono">
                {typeof window !== 'undefined' 
                  ? localStorage.getItem('token') ? 'Present' : 'Not present' 
                  : 'Loading...'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <button
            onClick={testConnection}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test API Connection'}
          </button>
        </div>

        {headers && (
          <div className="mb-8 p-6 bg-white rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">CORS Headers</h2>
            <pre className="bg-gray-800 text-green-400 p-4 rounded overflow-auto">
              {JSON.stringify(headers, null, 2)}
            </pre>
          </div>
        )}

        {result && (
          <div className="p-6 bg-white rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>
            <div className={`p-4 rounded ${result.success ? 'bg-green-100' : 'bg-red-100'}`}>
              <p className={`font-bold ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                {result.success ? '✅ Connection Successful!' : '❌ Connection Failed'}
              </p>
              <pre className="mt-2 bg-gray-800 text-white p-4 rounded overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        )}

        <div className="mt-8 p-6 bg-yellow-50 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Common CORS Solutions</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Make sure backend is running on port 5000</li>
            <li>Check that CORS headers are being sent from backend</li>
            <li>Ensure <code>withCredentials: true</code> is set in axios</li>
            <li>Verify that cookies are being sent with requests</li>
            <li>Check browser console for detailed error messages</li>
            <li>Try clearing browser cache and cookies</li>
            <li>Test with different browsers</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default TestCorsPage;