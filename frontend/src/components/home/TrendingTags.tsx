'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Hash } from 'lucide-react';

interface TrendingTagsProps {
  tags: string[];
}

const TrendingTags = ({ tags }: TrendingTagsProps) => {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Link
          key={tag}
          href={`/tag/${tag.toLowerCase()}`}
          onClick={() => setSelectedTag(tag)}
          className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            selectedTag === tag
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Hash className={`h-3.5 w-3.5 mr-1.5 ${
            selectedTag === tag ? 'text-white' : 'text-gray-500'
          }`} />
          {tag}
        </Link>
      ))}
    </div>
  );
};

export default TrendingTags;