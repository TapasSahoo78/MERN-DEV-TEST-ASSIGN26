'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/store/store';
import {
    fetchAllComments,
    deleteComment,
} from '@/lib/store/slices/adminSlice';
import {
    Search,
    Filter,
    MessageSquare,
    Download,
    Trash2,
    Eye,
    User,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    ThumbsUp,
    ThumbsDown,
    Flag,
    CheckCircle,
    XCircle,
    AlertTriangle,
    MoreVertical,
    FileText,
    Clock,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

const CommentsPage = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { comments, loading } = useSelector((state: RootState) => state.admin);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [selectedComment, setSelectedComment] = useState<any>(null);
    const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

    const fetchComments = useCallback(() => {
        dispatch(fetchAllComments({
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm,
        }));
    }, [dispatch, currentPage, itemsPerPage, searchTerm]);

    useEffect(() => {
        fetchComments();
    }, [fetchComments]);

    const handleStatusChange = async (commentId: string, status: string) => {
        // Implement status change logic
        console.log(`Change comment ${commentId} status to ${status}`);
        setActionMenuOpen(null);
        fetchComments();
    };

    const handleDeleteComment = async (commentId: string) => {
        if (confirm('Delete this comment?')) {
            await dispatch(deleteComment(commentId));
            fetchComments();
        }
    };

    const getStatusBadge = (status: string) => {
        const config = {
            active: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
            flagged: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertTriangle },
            hidden: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
            pending: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
        }[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: Clock };

        const Icon = config.icon;

        return (
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}>
                <Icon className="mr-1 h-3 w-3" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const filteredComments = comments.filter(comment => {
        if (statusFilter === 'all') return true;
        return comment.status === statusFilter;
    });

    const totalPages = Math.ceil(comments.length / itemsPerPage);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Comment Management</h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Moderate and manage user comments
                    </p>
                </div>
                <div className="mt-4 flex items-center space-x-3 sm:mt-0">
                    <button className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center">
                        <div className="rounded-lg bg-blue-100 p-3">
                            <MessageSquare className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Comments</p>
                            <p className="text-2xl font-bold text-gray-900">1,847</p>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <ThumbsUp className="mr-1 h-4 w-4 text-green-500" />
                        <span className="text-green-600">+245 this week</span>
                    </div>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center">
                        <div className="rounded-lg bg-yellow-100 p-3">
                            <Flag className="h-6 w-6 text-yellow-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Flagged</p>
                            <p className="text-2xl font-bold text-gray-900">23</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">Requires moderation</div>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center">
                        <div className="rounded-lg bg-green-100 p-3">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Approved</p>
                            <p className="text-2xl font-bold text-gray-900">1,567</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">95% approval rate</div>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center">
                        <div className="rounded-lg bg-red-100 p-3">
                            <XCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Deleted</p>
                            <p className="text-2xl font-bold text-gray-900">89</p>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-gray-500">4.8% of total</span>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search Comments
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by content or author..."
                                className="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="flagged">Flagged</option>
                            <option value="hidden">Hidden</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={fetchComments}
                            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            <div className="flex items-center justify-center">
                                <Filter className="mr-2 h-4 w-4" />
                                Apply Filters
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Comments List */}
            <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Comment & Author
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Post
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Engagement
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Date
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {filteredComments.map((comment) => (
                                <tr key={comment._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-start">
                                            <div className="h-10 w-10 flex-shrink-0">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500">
                                                    <span className="text-sm font-bold text-white">
                                                        {comment.author?.username?.charAt(0).toUpperCase() || 'U'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="flex items-center">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {comment.author?.username || 'Unknown'}
                                                    </p>
                                                    {comment.author?.role === 'admin' && (
                                                        <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">
                                                            Admin
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-1 text-sm text-gray-700 line-clamp-2">
                                                    {comment.content}
                                                </p>
                                                {comment.isEdited && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Edited {formatDistanceToNow(new Date(comment.editedAt), { addSuffix: true })}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link
                                            href={`/posts/${comment.post?.slug}`}
                                            className="group flex items-center text-sm text-gray-900 hover:text-blue-600"
                                        >
                                            <FileText className="mr-2 h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                                            <span className="line-clamp-2">{comment.post?.title}</span>
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(comment.status)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-4">
                                            <div className="flex items-center text-sm text-gray-500">
                                                <ThumbsUp className="mr-1 h-4 w-4" />
                                                {comment.likeCount || 0}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-500">
                                                <ThumbsDown className="mr-1 h-4 w-4" />
                                                {comment.dislikeCount || 0}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-500">
                                                <Flag className="mr-1 h-4 w-4" />
                                                {comment.spamReportCount || 0}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="flex items-center">
                                            <Clock className="mr-2 h-4 w-4 text-gray-400" />
                                            {format(new Date(comment.createdAt), 'MMM dd, yyyy')}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="relative">
                                            <button
                                                onClick={() => setActionMenuOpen(
                                                    actionMenuOpen === comment._id ? null : comment._id
                                                )}
                                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                            >
                                                <MoreVertical className="h-4 w-4" />
                                            </button>

                                            {actionMenuOpen === comment._id && (
                                                <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5">
                                                    <button
                                                        onClick={() => handleStatusChange(comment._id, 'active')}
                                                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusChange(comment._id, 'flagged')}
                                                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                                    >
                                                        Flag
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusChange(comment._id, 'hidden')}
                                                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                                    >
                                                        Hide
                                                    </button>
                                                    <div className="border-t border-gray-100">
                                                        <button
                                                            onClick={() => handleDeleteComment(comment._id)}
                                                            className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="border-t border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                            <span className="font-medium">
                                {Math.min(currentPage * itemsPerPage, filteredComments.length)}
                            </span>{' '}
                            of <span className="font-medium">{filteredComments.length}</span> comments
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="mr-2 h-4 w-4" />
                                Previous
                            </button>
                            <div className="flex items-center space-x-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`h-8 w-8 rounded-lg text-sm font-medium ${currentPage === pageNum
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-700 hover:bg-gray-100'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                                <ChevronRight className="ml-2 h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommentsPage;