'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/redux/store';
import { fetchDashboardStats } from '@/lib/redux/slices/adminSlice';

const AdminDashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { stats, loading } = useSelector((state: RootState) => state.admin);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const statCards = [
    { title: 'Total Users', value: stats?.totalUsers || 0, color: 'bg-blue-500' },
    { title: 'Total Posts', value: stats?.totalPosts || 0, color: 'bg-green-500' },
    { title: 'Total Comments', value: stats?.totalComments || 0, color: 'bg-purple-500' },
    { title: 'Active Today', value: stats?.usersToday || 0, color: 'bg-yellow-500' }
  ];

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className={`${stat.color} rounded-lg p-6 text-white shadow-lg`}
          >
            <h3 className="text-lg font-semibold mb-2">{stat.title}</h3>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Add more admin components here */}
    </div>
  );
};

export default AdminDashboard;