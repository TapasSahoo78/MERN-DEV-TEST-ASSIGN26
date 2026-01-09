import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
    category: {
        name: string;
        count: number;
        icon: LucideIcon;
        color: string;
    };
}

const CategoryCard = ({ category }: CategoryCardProps) => {
    const Icon = category.icon;

    return (
        <Link
            href={`/category/${category.name.toLowerCase()}`}
            className="group relative bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
        >
            {/* Background Gradient */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 ${category.color} rounded-xl`}></div>

            {/* Icon */}
            <div className={`relative h-14 w-14 rounded-xl ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className="h-7 w-7 text-white" />
            </div>

            {/* Content */}
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-gray-800">
                    {category.name}
                </h3>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                        {category.count} articles
                    </span>
                    <svg
                        className="h-5 w-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>
        </Link>
    );
};

export default CategoryCard;