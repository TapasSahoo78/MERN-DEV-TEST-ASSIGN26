'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/redux/store';
import {
  fetchAllPosts,
  deletePost,
  togglePostStatus,
} from '@/lib/redux/slices/adminSlice';
import {
  Search,
  Filter,
  FileText,
  Download,
  Edit,
  Trash2,
  Eye,
  Calendar,
  User,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  BarChart3,
  MessageSquare,
  ThumbsUp,
  MoreVertical,
  Globe,
  Lock,
  Archive,
  // Unarchive,
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

const PostsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { posts, loading } = useSelector((state: RootState) => state.admin);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [authorFilter, setAuthorFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);

  const fetchPosts = useCallback(() => {
    dispatch(fetchAllPosts({
      page: currentPage,
      limit: itemsPerPage,
      search: searchTerm,
    }));
  }, [dispatch, currentPage, itemsPerPage, searchTerm]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleBulkAction = async (action: 'delete' | 'archive' | 'publish') => {
    if (selectedPosts.length === 0) return;

    switch (action) {
      case 'delete':
        if (confirm(`Delete ${selectedPosts.length} post(s)?`)) {
          for (const postId of selectedPosts) {
            await dispatch(deletePost(postId));
          }
          setSelectedPosts([]);
          fetchPosts();
        }
        break;
      case 'archive':
        // Handle archive logic
        break;
      case 'publish':
        // Handle publish logic
        break;
    }
  };

  const handleStatusToggle = async (postId: string, isDeleted: boolean) => {
    await dispatch(togglePostStatus({ id: postId, isDeleted: !isDeleted }));
    fetchPosts();
  };

  const filteredPosts = posts.filter(post => {
    if (statusFilter === 'published') return !post.isDeleted;
    if (statusFilter === 'archived') return post.isDeleted;
    if (statusFilter === 'draft') return post.status === 'draft';
    return true;
  });

  const totalPages = Math.ceil(posts.length / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Post Management</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage and moderate blog posts
          </p>
        </div>
        <div className="mt-4 flex items-center space-x-3 sm:mt-0">
          <Link
            href="/posts/create"
            className="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <FileText className="mr-2 h-4 w-4" />
            New Post
          </Link>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedPosts.length > 0 && (
        <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="rounded-full bg-blue-100 p-2">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-900">
                  {selectedPosts.length} post(s) selected
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleBulkAction('publish')}
                className="inline-flex items-center rounded-lg bg-white px-3 py-2 text-sm font-medium text-green-700 border border-green-300 hover:bg-green-50"
              >
                <Globe className="mr-2 h-4 w-4" />
                Publish
              </button>
              <button
                onClick={() => handleBulkAction('archive')}
                className="inline-flex items-center rounded-lg bg-white px-3 py-2 text-sm font-medium text-yellow-700 border border-yellow-300 hover:bg-yellow-50"
              >
                <Archive className="mr-2 h-4 w-4" />
                Archive
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="inline-flex items-center rounded-lg bg-white px-3 py-2 text-sm font-medium text-red-700 border border-red-300 hover:bg-red-50"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </button>
              <button
                onClick={() => setSelectedPosts([])}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Posts
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title or content..."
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
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author
            </label>
            <select
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">All Authors</option>
              <option value="john">John Doe</option>
              <option value="jane">Jane Smith</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={fetchPosts}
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

      {/* Posts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {filteredPosts.map((post:object) => (
          <div
            key={post._id}
            className="group relative rounded-xl bg-white shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            {/* Selection checkbox */}
            <div className="absolute left-4 top-4 z-10">
              <input
                type="checkbox"
                checked={selectedPosts.includes(post._id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedPosts([...selectedPosts, post._id]);
                  } else {
                    setSelectedPosts(selectedPosts.filter(id => id !== post._id));
                  }
                }}
                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            {/* Post image/thumbnail */}
            <div className="h-48 overflow-hidden rounded-t-xl bg-gradient-to-br from-blue-100 to-purple-100">
              {post.image ? (
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <FileText className="h-12 w-12 text-gray-400" />
                </div>
              )}
            </div>

            {/* Post content */}
            <div className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {post.author?.username?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {post.author?.username || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(post.createdAt), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  post.isDeleted
                    ? 'bg-red-100 text-red-800'
                    : post.status === 'draft'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {post.isDeleted ? 'Archived' : post.status === 'draft' ? 'Draft' : 'Published'}
                </div>
              </div>

              <h3 className="mb-2 text-lg font-semibold text-gray-900 line-clamp-2">
                {post.title}
              </h3>
              <p className="mb-4 text-sm text-gray-600 line-clamp-3">
                {post.excerpt || post.content?.substring(0, 150)}...
              </p>

              {/* Stats */}
              <div className="mb-4 flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Eye className="mr-1.5 h-4 w-4" />
                  {post.views || 0} views
                </div>
                <div className="flex items-center">
                  <MessageSquare className="mr-1.5 h-4 w-4" />
                  {post.commentCount || 0} comments
                </div>
                <div className="flex items-center">
                  <ThumbsUp className="mr-1.5 h-4 w-4" />
                  {post.likes || 0} likes
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                <div className="flex items-center space-x-2">
                  <Link
                    href={`/posts/${post.slug}`}
                    target="_blank"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    <div className="flex items-center">
                      <Eye className="mr-1.5 h-4 w-4" />
                      View
                    </div>
                  </Link>
                  <Link
                    href={`/admin/posts/edit/${post._id}`}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    <div className="flex items-center">
                      <Edit className="mr-1.5 h-4 w-4" />
                      Edit
                    </div>
                  </Link>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleStatusToggle(post._id, post.isDeleted)}
                    className={`rounded-lg p-2 ${
                      post.isDeleted
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-yellow-600 hover:bg-yellow-50'
                    }`}
                    title={post.isDeleted ? 'Restore' : 'Archive'}
                  >
                    {/* {post.isDeleted ? (
                      // <Unarchive className="h-4 w-4" />
                    ) : (
                      // <Archive className="h-4 w-4" />
                    )} */}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this post?')) {
                        dispatch(deletePost(post._id));
                        fetchPosts();
                      }
                    }}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPosts.length === 0 && (
        <div className="rounded-xl bg-white p-12 text-center border border-gray-200">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No posts found</h3>
          <p className="mt-2 text-gray-600">
            {searchTerm
              ? `No posts matching "${searchTerm}"`
              : 'There are no posts to display.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {filteredPosts.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium">
                {Math.min(currentPage * itemsPerPage, filteredPosts.length)}
              </span>{' '}
              of <span className="font-medium">{filteredPosts.length}</span> posts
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
                      className={`h-8 w-8 rounded-lg text-sm font-medium ${
                        currentPage === pageNum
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
      )}
    </div>
  );
};

export default PostsPage;