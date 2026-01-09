'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    FileText,
    MessageSquare,
    TrendingUp,
    TrendingDown,
    Eye,
    ThumbsUp,
    Share2,
    Clock,
    Calendar,
    Download,
    Filter,
    BarChart3,
    PieChart,
    Activity,
} from 'lucide-react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

const AnalyticsPage = () => {
    const [timeRange, setTimeRange] = useState('7d');
    const [loading, setLoading] = useState(false);

    // Mock data - replace with actual API calls
    const userGrowthData = [
        { date: 'Jan 1', users: 1200 },
        { date: 'Jan 2', users: 1250 },
        { date: 'Jan 3', users: 1320 },
        { date: 'Jan 4', users: 1400 },
        { date: 'Jan 5', users: 1500 },
        { date: 'Jan 6', users: 1620 },
        { date: 'Jan 7', users: 1750 },
    ];

    const postPerformanceData = [
        { name: 'Tech', value: 400, color: '#0088FE' },
        { name: 'Lifestyle', value: 300, color: '#00C49F' },
        { name: 'Business', value: 300, color: '#FFBB28' },
        { name: 'Entertainment', value: 200, color: '#FF8042' },
    ];

    const engagementData = [
        { day: 'Mon', views: 2400, likes: 400, comments: 240 },
        { day: 'Tue', views: 1398, likes: 300, comments: 221 },
        { day: 'Wed', views: 9800, likes: 200, comments: 229 },
        { day: 'Thu', views: 3908, likes: 278, comments: 200 },
        { day: 'Fri', views: 4800, likes: 189, comments: 218 },
        { day: 'Sat', views: 3800, likes: 239, comments: 250 },
        { day: 'Sun', views: 4300, likes: 349, comments: 210 },
    ];

    const topPosts = [
        { title: 'The Future of AI in 2024', views: 12500, likes: 2450, comments: 320 },
        { title: 'Building Scalable Web Apps', views: 8900, likes: 1870, comments: 210 },
        { title: 'React 18 Best Practices', views: 7600, likes: 1650, comments: 190 },
        { title: 'Node.js Performance Tips', views: 5400, likes: 1200, comments: 150 },
        { title: 'Database Optimization Guide', views: 4300, likes: 980, comments: 120 },
    ];

    const statsCards = [
        {
            title: 'Total Visitors',
            value: '45,234',
            change: '+12.5%',
            trending: 'up',
            icon: Eye,
            color: 'bg-blue-500',
        },
        {
            title: 'Avg. Time on Site',
            value: '4m 32s',
            change: '+2.3%',
            trending: 'up',
            icon: Clock,
            color: 'bg-green-500',
        },
        {
            title: 'Bounce Rate',
            value: '34.2%',
            change: '-1.8%',
            trending: 'down',
            icon: Activity,
            color: 'bg-purple-500',
        },
        {
            title: 'Conversion Rate',
            value: '3.8%',
            change: '+0.7%',
            trending: 'up',
            icon: TrendingUp,
            color: 'bg-yellow-500',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Monitor your blog performance and user engagement
                    </p>
                </div>
                <div className="mt-4 flex items-center space-x-3 sm:mt-0">
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                        <option value="24h">Last 24 hours</option>
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                    </select>
                    <button className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statsCards.map((stat, index) => (
                    <div
                        key={index}
                        className="rounded-xl bg-white p-6 shadow-sm border border-gray-200"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                            <div className={`rounded-lg p-3 ${stat.color}`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center text-sm">
                            {stat.trending === 'up' ? (
                                <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                            ) : (
                                <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
                            )}
                            <span className={stat.trending === 'up' ? 'text-green-600' : 'text-red-600'}>
                                {stat.change} from last period
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* User Growth Chart */}
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">User Growth</h3>
                            <p className="text-sm text-gray-600">New users over time</p>
                        </div>
                        <BarChart3 className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={userGrowthData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" stroke="#666" />
                                <YAxis stroke="#666" />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    dot={{ fill: '#3b82f6' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Post Categories */}
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Post Categories</h3>
                            <p className="text-sm text-gray-600">Distribution by category</p>
                        </div>
                        <PieChart className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={postPerformanceData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {postPerformanceData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Engagement Metrics */}
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 lg:col-span-2">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Engagement Metrics</h3>
                            <p className="text-sm text-gray-600">Views, likes, and comments over time</p>
                        </div>
                        <Activity className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={engagementData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="day" stroke="#666" />
                                <YAxis stroke="#666" />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="views" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="likes" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="comments" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Top Performing Posts */}
            <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Top Performing Posts</h3>
                        <p className="text-sm text-gray-600">Most viewed posts in the last 30 days</p>
                    </div>
                    <TrendingUp className="h-5 w-5 text-gray-400" />
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Post Title
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Views
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Likes
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Comments
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Engagement Rate
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {topPosts.map((post, index) => (
                                <tr key={index}>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                                                <FileText className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-gray-900">{post.title}</p>
                                                <p className="text-xs text-gray-500">Published 2 days ago</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <Eye className="mr-2 h-4 w-4 text-gray-400" />
                                            <span className="text-sm font-medium">{post.views.toLocaleString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <ThumbsUp className="mr-2 h-4 w-4 text-gray-400" />
                                            <span className="text-sm font-medium">{post.likes.toLocaleString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <MessageSquare className="mr-2 h-4 w-4 text-gray-400" />
                                            <span className="text-sm font-medium">{post.comments}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <Share2 className="mr-2 h-4 w-4 text-gray-400" />
                                            <span className="text-sm font-medium">
                                                {((post.likes + post.comments) / post.views * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;