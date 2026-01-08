'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/redux/store';
import { fetchDashboardStats } from '@/lib/redux/slices/adminSlice';
import {
    Users,
    FileText,
    MessageSquare,
    UserPlus,
    FilePlus,
    TrendingUp,
} from 'lucide-react';

const AdminDashboard = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { stats, loading } = useSelector((state: RootState) => state.admin);
    const [timeRange, setTimeRange] = useState('today');

    useEffect(() => {
        dispatch(fetchDashboardStats());
    }, [dispatch, timeRange]);

    const statCards = [
        {
            title: 'Total Users',
            value: stats?.totalUsers || 0,
            icon: <Users className="h-6 w-6 text-white" />,
            color: 'bg-blue-500',
            change: '+12%',
        },
        {
            title: 'Total Posts',
            value: stats?.totalPosts || 0,
            icon: <FileText className="h-6 w-6 text-white" />,
            color: 'bg-green-500',
            change: '+8%',
        },
        {
            title: 'Total Comments',
            value: stats?.totalComments || 0,
            icon: <MessageSquare className="h-6 w-6 text-white" />,
            color: 'bg-purple-500',
            change: '+15%',
        },
        {
            title: 'New Users Today',
            value: stats?.usersToday || 0,
            icon: <UserPlus className="h-6 w-6 text-white" />,
            color: 'bg-yellow-500',
            change: '+5',
        },
        {
            title: 'New Posts Today',
            value: stats?.postsToday || 0,
            icon: <FilePlus className="h-6 w-6 text-white" />,
            color: 'bg-red-500',
            change: '+3',
        },
    ];

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                    <p className="mt-2 text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-gray-600">Welcome back, Admin! Here's what's happening.</p>
                </div>
                <div className="flex space-x-2">
                    {['today', 'week', 'month', 'year'].map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium ${timeRange === range
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {range.charAt(0).toUpperCase() + range.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 mb-8">
                {statCards.map((stat, index) => (
                    <div
                        key={index}
                        className={`${stat.color} rounded-xl p-6 text-white shadow-lg transition-transform hover:scale-105`}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium opacity-90">{stat.title}</p>
                                <p className="mt-2 text-3xl font-bold">{stat.value.toLocaleString()}</p>
                            </div>
                            <div className="rounded-full bg-white/20 p-3">
                                {stat.icon}
                            </div>
                        </div>
                        <div className="mt-4 flex items-center text-sm">
                            <TrendingUp className="mr-1 h-4 w-4" />
                            <span>{stat.change} from last week</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Users */}
            <div className="mb-8 rounded-lg bg-white p-6 shadow">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
                    <button className="text-sm text-blue-600 hover:text-blue-800">
                        View all
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    User
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Email
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Role
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Joined
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {stats?.recentUsers?.map((user: any) => (
                                <tr key={user._id}>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                                    {user.username.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="font-medium text-gray-900">{user.username}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                        {user.email}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${user.role === 'admin'
                                            ? 'bg-purple-100 text-purple-800'
                                            : 'bg-green-100 text-green-800'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                                            Active
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-lg bg-white p-6 shadow">
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h3>
                    <div className="space-y-3">
                        <button className="flex w-full items-center justify-between rounded-lg bg-blue-50 p-3 text-blue-700 hover:bg-blue-100">
                            <span>Create New Post</span>
                            <FilePlus className="h-5 w-5" />
                        </button>
                        <button className="flex w-full items-center justify-between rounded-lg bg-green-50 p-3 text-green-700 hover:bg-green-100">
                            <span>Add New User</span>
                            <UserPlus className="h-5 w-5" />
                        </button>
                        <button className="flex w-full items-center justify-between rounded-lg bg-purple-50 p-3 text-purple-700 hover:bg-purple-100">
                            <span>View Reports</span>
                            <TrendingUp className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div className="rounded-lg bg-white p-6 shadow md:col-span-2">
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">System Health</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="mb-1 flex justify-between text-sm">
                                <span className="text-gray-600">Database</span>
                                <span className="font-medium text-green-600">Online</span>
                            </div>
                            <div className="h-2 rounded-full bg-gray-200">
                                <div className="h-full w-full rounded-full bg-green-500"></div>
                            </div>
                        </div>
                        <div>
                            <div className="mb-1 flex justify-between text-sm">
                                <span className="text-gray-600">API Response Time</span>
                                <span className="font-medium text-green-600">45ms</span>
                            </div>
                            <div className="h-2 rounded-full bg-gray-200">
                                <div className="h-full w-3/4 rounded-full bg-blue-500"></div>
                            </div>
                        </div>
                        <div>
                            <div className="mb-1 flex justify-between text-sm">
                                <span className="text-gray-600">Storage</span>
                                <span className="font-medium text-yellow-600">65%</span>
                            </div>
                            <div className="h-2 rounded-full bg-gray-200">
                                <div className="h-full w-2/3 rounded-full bg-yellow-500"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;