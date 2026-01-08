"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const Post_1 = __importDefault(require("../models/Post"));
class PostService {
    async createPost(data) {
        const post = new Post_1.default(data);
        return await post.save();
    }
    async getPosts(page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            Post_1.default.find({ isDeleted: false })
                .populate('author', 'username email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Post_1.default.countDocuments({ isDeleted: false })
        ]);
        return {
            posts,
            total,
            pages: Math.ceil(total / limit)
        };
    }
    async getPostById(id) {
        return await Post_1.default.findOne({
            _id: id,
            isDeleted: false
        }).populate('author', 'username email');
    }
    async updatePost(id, data, userId) {
        return await Post_1.default.findOneAndUpdate({
            _id: id,
            author: userId,
            isDeleted: false
        }, data, { new: true, runValidators: true });
    }
    async softDeletePost(id, userId) {
        return await Post_1.default.findOneAndUpdate({
            _id: id,
            author: userId,
            isDeleted: false
        }, {
            isDeleted: true,
            deletedAt: new Date()
        }, { new: true });
    }
}
exports.PostService = PostService;
exports.default = new PostService();
