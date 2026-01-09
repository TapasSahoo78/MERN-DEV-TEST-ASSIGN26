import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  User,
  Clock,
  Eye,
  MessageSquare,
  ThumbsUp,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface FeaturedPostProps {
  post: {
    id: string;
    title: string;
    excerpt: string;
    author: { name: string; avatar: string };
    image: string;
    date: string;
    readTime: string;
    views: number;
    likes: number;
    comments: number;
    category: string;
    trending?: boolean;
  };
  isLarge?: boolean;
}

const FeaturedPost = ({ post, isLarge = false }: FeaturedPostProps) => {
  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  return (
    <article className={`group relative rounded-2xl overflow-hidden ${
      isLarge ? 'lg:col-span-2 lg:row-span-2' : ''
    }`}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={post.image}
          alt={post.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      </div>
      
      {/* Content */}
      <div className="relative h-full min-h-[400px] flex flex-col justify-end p-8">
        {/* Category and Trending Badge */}
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium">
            {post.category}
          </span>
          {post.trending && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-medium">
              <TrendingUp className="h-3 w-3 mr-1" />
              Trending
            </span>
          )}
        </div>
        
        {/* Title */}
        <Link href={`/posts/${post.id}`}>
          <h3 className={`text-white font-bold mb-4 group-hover:text-blue-300 transition-colors ${
            isLarge ? 'text-3xl lg:text-4xl' : 'text-2xl'
          }`}>
            {post.title}
          </h3>
        </Link>
        
        {/* Excerpt */}
        <p className={`text-gray-200 mb-6 ${
          isLarge ? 'text-lg' : 'text-base'
        } line-clamp-3`}>
          {post.excerpt}
        </p>
        
        {/* Meta Information */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {post.author.name.charAt(0)}
            </div>
            <div className="ml-3">
              <p className="text-white font-medium">{post.author.name}</p>
              <div className="flex items-center text-sm text-gray-300">
                <Calendar className="h-3 w-3 mr-1" />
                {post.date}
                <span className="mx-2">•</span>
                <Clock className="h-3 w-3 mr-1" />
                {post.readTime}
              </div>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-white text-sm">
              <Eye className="h-4 w-4 mr-1.5" />
              {formatNumber(post.views)}
            </div>
            <div className="flex items-center text-white text-sm">
              <ThumbsUp className="h-4 w-4 mr-1.5" />
              {formatNumber(post.likes)}
            </div>
            <div className="flex items-center text-white text-sm">
              <MessageSquare className="h-4 w-4 mr-1.5" />
              {formatNumber(post.comments)}
            </div>
          </div>
        </div>
        
        {/* Read More Link */}
        <Link
          href={`/posts/${post.id}`}
          className="absolute bottom-8 right-8 h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white hover:scale-110 transition-transform group/readmore"
        >
          <ArrowRight className="h-5 w-5 group-hover/readmore:translate-x-1 transition-transform" />
        </Link>
      </div>
    </article>
  );
};

export default FeaturedPost;