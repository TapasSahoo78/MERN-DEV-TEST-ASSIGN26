'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/redux/store';
import {
  Search,
  TrendingUp,
  Calendar,
  User,
  Clock,
  Eye,
  MessageSquare,
  ThumbsUp,
  Bookmark,
  Share2,
  ChevronRight,
  ArrowRight,
  Tag,
  Filter,
  Sparkles,
  BookOpen,
  Users,
  Award,
  Globe,
  Zap,
} from 'lucide-react';

// import PostCard from '@/components/home/PostCard';
// import CategoryCard from '@/components/home/CategoryCard';
// import FeaturedPost from '@/components/home/FeaturedPost';
// import Newsletter from '@/components/home/Newsletter';
// import TrendingTags from '@/components/home/TrendingTags';

const HomePageOLd = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  // Mock data - replace with API calls
  const featuredPosts = [
    {
      id: '1',
      title: 'The Future of AI in Web Development',
      excerpt: 'Explore how artificial intelligence is revolutionizing the way we build and interact with web applications.',
      author: { name: 'Alex Johnson', avatar: '/avatars/alex.jpg' },
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070',
      date: '2024-01-15',
      readTime: '8 min read',
      views: 12500,
      likes: 2450,
      comments: 320,
      category: 'Technology',
      trending: true,
    },
    {
      id: '2',
      title: 'Mastering React 18: New Features and Best Practices',
      excerpt: 'A comprehensive guide to the latest React features including concurrent rendering and server components.',
      author: { name: 'Sarah Miller', avatar: '/avatars/sarah.jpg' },
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070',
      date: '2024-01-14',
      readTime: '12 min read',
      views: 8900,
      likes: 1870,
      comments: 210,
      category: 'Web Development',
      trending: true,
    },
    {
      id: '3',
      title: 'Building Scalable APIs with Node.js and TypeScript',
      excerpt: 'Learn how to design and implement production-ready APIs that can handle millions of requests.',
      author: { name: 'Mike Chen', avatar: '/avatars/mike.jpg' },
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070',
      date: '2024-01-13',
      readTime: '10 min read',
      views: 7600,
      likes: 1650,
      comments: 190,
      category: 'Backend',
    },
  ];

  const categories = [
    { name: 'Technology', count: 45, icon: Zap, color: 'bg-blue-500' },
    { name: 'Web Development', count: 32, icon: Globe, color: 'bg-green-500' },
    { name: 'Design', count: 28, icon: Sparkles, color: 'bg-purple-500' },
    { name: 'Programming', count: 56, icon: BookOpen, color: 'bg-red-500' },
    { name: 'DevOps', count: 18, icon: Award, color: 'bg-yellow-500' },
    { name: 'Career', count: 22, icon: Users, color: 'bg-indigo-500' },
  ];

  const trendingTags = [
    'React', 'TypeScript', 'Next.js', 'Node.js', 'Docker', 'AWS',
    'Machine Learning', 'UI/UX', 'GraphQL', 'Microservices', 'Security',
  ];

  const recentPosts = [
    {
      id: '4',
      title: 'The Power of Tailwind CSS in Modern Web Design',
      excerpt: 'How utility-first CSS is changing the way we style web applications.',
      author: { name: 'Emma Davis', avatar: '/avatars/emma.jpg' },
      date: '2024-01-12',
      readTime: '6 min read',
      views: 5400,
      category: 'Design',
    },
    {
      id: '5',
      title: 'Database Optimization Techniques for High-Traffic Apps',
      excerpt: 'Essential strategies to keep your database performant under heavy load.',
      author: { name: 'James Wilson', avatar: '/avatars/james.jpg' },
      date: '2024-01-11',
      readTime: '15 min read',
      views: 4300,
      category: 'Backend',
    },
    {
      id: '6',
      title: 'Getting Started with GraphQL: A Practical Guide',
      excerpt: 'Learn how to implement GraphQL in your projects with real-world examples.',
      author: { name: 'Lisa Brown', avatar: '/avatars/lisa.jpg' },
      date: '2024-01-10',
      readTime: '11 min read',
      views: 3800,
      category: 'API',
    },
    {
      id: '7',
      title: 'Building Mobile-First Responsive Websites',
      excerpt: 'Best practices for creating websites that work beautifully on all devices.',
      author: { name: 'David Lee', avatar: '/avatars/david.jpg' },
      date: '2024-01-09',
      readTime: '9 min read',
      views: 5200,
      category: 'Web Development',
    },
  ];

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search results
      console.log('Searching for:', searchQuery);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            {/* Hero skeleton */}
            <div className="h-96 rounded-2xl bg-gray-200 mb-8"></div>

            {/* Categories skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 rounded-xl bg-gray-200"></div>
              ))}
            </div>

            {/* Posts skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 rounded-xl bg-gray-200"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 py-20">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container relative mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Sparkles className="h-4 w-4 text-white mr-2" />
              <span className="text-sm font-medium text-white">
                Welcome to DevBlog - Where Developers Share Knowledge
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Read, Write & Share
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">
                Technical Insights
              </span>
            </h1>

            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join our community of developers. Discover tutorials, share experiences,
              and stay updated with the latest in technology and programming.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for articles, tutorials, or topics..."
                  className="w-full pl-12 pr-40 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2.5 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <div className="flex items-center text-white/80">
                <Users className="h-5 w-5 mr-2" />
                <span className="font-medium">10K+</span>
                <span className="ml-1">Active Members</span>
              </div>
              <div className="flex items-center text-white/80">
                <BookOpen className="h-5 w-5 mr-2" />
                <span className="font-medium">2K+</span>
                <span className="ml-1">Articles</span>
              </div>
              <div className="flex items-center text-white/80">
                <MessageSquare className="h-5 w-5 mr-2" />
                <span className="font-medium">50K+</span>
                <span className="ml-1">Comments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-auto">
            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
              fill="currentColor" className="text-gray-50" opacity="1"></path>
          </svg>
        </div>
      </section>

      {/* Featured Posts */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Featured Articles
                <span className="block w-12 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mt-2"></span>
              </h2>
              <p className="text-gray-600">Handpicked quality content from our community</p>
            </div>
            <Link
              href="/posts"
              className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium group"
            >
              View all articles
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {featuredPosts.map((post, index) => (
              <FeaturedPost key={post.id} post={post} isLarge={index === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Explore by Category
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Dive deep into specific topics that interest you the most
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              // <CategoryCard key={category.name} category={category} />
              <></>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Main Posts */}
            <div className="lg:w-2/3">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Latest Articles</h2>
                  <p className="text-gray-600">Fresh content from our community</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="flex items-center px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </button>
                  <select className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option>Latest</option>
                    <option>Popular</option>
                    <option>Trending</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentPosts.map((post) => (
                  // <PostCard key={post.id} post={post} />
                  <></>
                ))}
              </div>

              {/* Load More */}
              <div className="mt-12 text-center">
                <button className="inline-flex items-center justify-center px-8 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl">
                  Load More Articles
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Column - Sidebar */}
            <div className="lg:w-1/3">
              {/* Trending Tags */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    <TrendingUp className="h-5 w-5 inline mr-2 text-blue-500" />
                    Trending Topics
                  </h3>
                  <Tag className="h-5 w-5 text-gray-400" />
                </div>
                {/* <TrendingTags tags={trendingTags} /> */}
              </div>

              {/* Newsletter */}
              {/* <Newsletter /> */}

              {/* Popular Authors */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Top Contributors
                </h3>
                <div className="space-y-4">
                  {[
                    { name: 'Alex Johnson', role: 'Senior Dev', posts: 42, avatar: '/avatars/alex.jpg' },
                    { name: 'Sarah Miller', role: 'UI/UX Expert', posts: 38, avatar: '/avatars/sarah.jpg' },
                    { name: 'Mike Chen', role: 'Backend Lead', posts: 35, avatar: '/avatars/mike.jpg' },
                    { name: 'Emma Davis', role: 'Designer', posts: 29, avatar: '/avatars/emma.jpg' },
                  ].map((author, index) => (
                    <div key={author.name} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="relative">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {author.name.charAt(0)}
                        </div>
                        {index < 3 && (
                          <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-yellow-500 flex items-center justify-center">
                            <Award className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="ml-4 flex-1">
                        <h4 className="font-medium text-gray-900">{author.name}</h4>
                        <p className="text-sm text-gray-500">{author.role}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">{author.posts}</div>
                        <div className="text-xs text-gray-500">posts</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Call to Action */}
              <div className="mt-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-center">
                <h3 className="text-xl font-bold text-white mb-3">
                  Start Writing Today
                </h3>
                <p className="text-white/90 mb-4">
                  Share your knowledge with thousands of developers
                </p>
                <Link
                  href={isAuthenticated ? '/posts/create' : '/register'}
                  className="inline-flex items-center justify-center w-full py-3 rounded-lg bg-white text-blue-600 font-medium hover:bg-gray-100 transition-colors"
                >
                  {isAuthenticated ? 'Create Post' : 'Join Now'}
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '10,000+', label: 'Active Members', icon: Users },
              { value: '2,500+', label: 'Published Articles', icon: BookOpen },
              { value: '50,000+', label: 'Community Comments', icon: MessageSquare },
              { value: '1M+', label: 'Monthly Views', icon: Eye },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="text-center">
                  <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 mb-4">
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-300">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <BookOpen className="h-6 w-6" />
                </div>
                <span className="ml-3 text-xl font-bold">DevBlog</span>
              </div>
              <p className="text-gray-400 mb-6">
                A community platform for developers to share knowledge, learn, and grow together.
              </p>
              <div className="flex space-x-4">
                {['Twitter', 'GitHub', 'LinkedIn', 'Discord'].map((social) => (
                  <a
                    key={social}
                    href="#"
                    className="h-10 w-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors"
                  >
                    {social.charAt(0)}
                  </a>
                ))}
              </div>
            </div>

            {[
              {
                title: 'Platform',
                links: ['About Us', 'Write for Us', 'Community Guidelines', 'Contact'],
              },
              {
                title: 'Resources',
                links: ['Documentation', 'Tutorials', 'API Reference', 'Help Center'],
              },
              {
                title: 'Legal',
                links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Disclaimer'],
              },
            ].map((column) => (
              <div key={column.title}>
                <h4 className="font-semibold mb-4 text-lg">{column.title}</h4>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} DevBlog. All rights reserved.</p>
            <p className="mt-2 text-sm">Made with ❤️ for developers worldwide</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;