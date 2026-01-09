import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Calendar,
    User,
    Clock,
    Eye,
    MessageSquare,
    ThumbsUp,
    Bookmark,
    Share2,
    TrendingUp,
} from 'lucide-react';

interface PostCardProps {
    post: {
        id: string;
        title: string;
        excerpt: string;
        author: { name: string; avatar: string };
        image?: string;
        date: string;
        readTime: string;
        views: number;
        likes: number;
        comments: number;
        category: string;
        trending?: boolean;
    };
}

const PostCard = ({ post }: PostCardProps) => {
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [isLiked, setIsLiked] = useState(false);

    const formatNumber = (num: number): string => {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return num?.toString();
    };

    // Handle image URL - use placeholder if not provided
    const imageUrl = post.image || `https://via.placeholder.com/400x200/3b82f6/ffffff?text=${encodeURIComponent(post.title)}`;

    return (
        <article className="group bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
            {/* Post Image */}
            <div className="relative h-48 overflow-hidden">
                <Image
                    src={imageUrl}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                {post.trending && (
                    <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-medium">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            Trending
                        </span>
                    </div>
                )}
                <div className="absolute top-4 right-4">
                    <button
                        onClick={() => setIsBookmarked(!isBookmarked)}
                        className="h-9 w-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                    >
                        <Bookmark
                            className={`h-4 w-4 ${isBookmarked ? 'text-yellow-400 fill-yellow-400' : 'text-white'}`}
                        />
                    </button>
                </div>
                <div className="absolute bottom-4 left-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-medium">
                        {post.category}
                    </span>
                </div>
            </div>

            {/* Post Content */}
            <div className="p-6">
                {/* Author and Date */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                            {post.author.name.charAt(0)}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">{post.author.name}</p>
                            <div className="flex items-center text-xs text-gray-500">
                                <Calendar className="h-3 w-3 mr-1" />
                                {post.date}
                                <span className="mx-2">•</span>
                                <Clock className="h-3 w-3 mr-1" />
                                {post.readTime}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Title and Excerpt */}
                <Link href={`/posts/${post.id}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {post.title}
                    </h3>
                </Link>
                <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.excerpt}
                </p>

                {/* Stats and Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center text-sm text-gray-500">
                            <Eye className="h-4 w-4 mr-1.5" />
                            {formatNumber(post.views)}
                        </div>
                        <button
                            onClick={() => setIsLiked(!isLiked)}
                            className={`flex items-center text-sm ${isLiked ? 'text-red-500' : 'text-gray-500'} hover:text-red-600`}
                        >
                            <ThumbsUp className={`h-4 w-4 mr-1.5 ${isLiked ? 'fill-red-500' : ''}`} />
                            {formatNumber(post.likes + (isLiked ? 1 : 0))}
                        </button>
                        <div className="flex items-center text-sm text-gray-500">
                            <MessageSquare className="h-4 w-4 mr-1.5" />
                            {formatNumber(post.comments)}
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <button className="h-8 w-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700">
                            <Share2 className="h-4 w-4" />
                        </button>
                        <Link
                            href={`/posts/${post.id}`}
                            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                            Read more
                            <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
};

export default PostCard;