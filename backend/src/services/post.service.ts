import Post, { IPost } from '../models/Post';
import { Types } from 'mongoose';

export class PostService {
    async createPost(data: Partial<IPost>): Promise<IPost> {
        const post = new Post(data);
        return await post.save();
    }

    async getPosts(page: number = 1, limit: number = 10): Promise<{
        posts: IPost[];
        total: number;
        pages: number;
    }> {
        const skip = (page - 1) * limit;

        const [posts, total] = await Promise.all([
            Post.find({ isDeleted: false })
                .populate('author', 'username email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Post.countDocuments({ isDeleted: false })
        ]);

        return {
            posts,
            total,
            pages: Math.ceil(total / limit)
        };
    }

    async getPostById(id: string): Promise<IPost | null> {
        return await Post.findOne({
            _id: id,
            isDeleted: false
        }).populate('author', 'username email');
    }

    async updatePost(
        id: string,
        data: Partial<IPost>,
        userId: Types.ObjectId
    ): Promise<IPost | null> {
        return await Post.findOneAndUpdate(
            {
                _id: id,
                author: userId,
                isDeleted: false
            },
            data,
            { new: true, runValidators: true }
        );
    }

    async softDeletePost(id: string, userId: Types.ObjectId): Promise<IPost | null> {
        return await Post.findOneAndUpdate(
            {
                _id: id,
                author: userId,
                isDeleted: false
            },
            {
                isDeleted: true,
                deletedAt: new Date()
            },
            { new: true }
        );
    }
}

export default new PostService();