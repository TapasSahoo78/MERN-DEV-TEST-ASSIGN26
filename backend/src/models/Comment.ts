import mongoose, { Document, Schema, Model } from 'mongoose';
import { IUser } from './User';
import { IPost } from './Post';

export interface IComment extends Document {
    content: string;
    author: mongoose.Types.ObjectId | IUser;
    post: mongoose.Types.ObjectId | IPost;
    parentComment?: mongoose.Types.ObjectId | IComment; // For nested comments/replies
    isEdited: boolean;
    editedAt?: Date;
    isDeleted: boolean;
    deletedAt?: Date;
    deletedBy?: mongoose.Types.ObjectId | IUser;
    likes: mongoose.Types.ObjectId[];
    dislikes: mongoose.Types.ObjectId[];
    spamReports: {
        reporter: mongoose.Types.ObjectId;
        reason: string;
        createdAt: Date;
    }[];
    status: 'active' | 'flagged' | 'hidden' | 'pending';
    metadata?: {
        userAgent?: string;
        ipAddress?: string;
    };
}

export interface ICommentModel extends Model<IComment> {
    findActiveCommentsByPost(postId: string, page?: number, limit?: number): Promise<{
        comments: IComment[];
        total: number;
        pages: number;
    }>;
    findReplies(parentId: string): Promise<IComment[]>;
    softDelete(commentId: string, deletedBy?: string): Promise<IComment | null>;
    restore(commentId: string): Promise<IComment | null>;
}

const CommentSchema: Schema = new Schema({
    content: {
        type: String,
        required: [true, 'Comment content is required'],
        trim: true,
        minlength: [1, 'Comment must be at least 1 character'],
        maxlength: [5000, 'Comment cannot exceed 5000 characters'],
    },

    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Comment author is required'],
        index: true,
    },

    post: {
        type: Schema.Types.ObjectId,
        ref: 'Post',
        required: [true, 'Post reference is required'],
        index: true,
    },

    parentComment: {
        type: Schema.Types.ObjectId,
        ref: 'Comment',
        default: null,
        index: true,
    },

    isEdited: {
        type: Boolean,
        default: false,
    },

    editedAt: {
        type: Date,
        default: null,
    },

    isDeleted: {
        type: Boolean,
        default: false,
    },

    deletedAt: {
        type: Date,
        default: null,
    },

    deletedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },

    likes: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }],

    dislikes: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }],

    spamReports: [{
        reporter: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        reason: {
            type: String,
            required: true,
            trim: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }],

    status: {
        type: String,
        enum: ['active', 'flagged', 'hidden', 'pending'],
        default: 'active',
        index: true,
    },

    metadata: {
        userAgent: {
            type: String,
            default: null,
        },
        ipAddress: {
            type: String,
            default: null,
        },
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// Virtual for replies
CommentSchema.virtual('replies', {
    ref: 'Comment',
    localField: '_id',
    foreignField: 'parentComment',
    justOne: false,
});

// Virtual for reply count
CommentSchema.virtual('replyCount', {
    ref: 'Comment',
    localField: '_id',
    foreignField: 'parentComment',
    count: true,
});

// Virtual for like count
CommentSchema.virtual('likeCount').get(function (this: IComment) {
    return this.likes.length;
});

// Virtual for dislike count
CommentSchema.virtual('dislikeCount').get(function (this: IComment) {
    return this.dislikes.length;
});

// Virtual for spam report count
CommentSchema.virtual('spamReportCount').get(function (this: IComment) {
    return this.spamReports.length;
});

// Indexes for performance
CommentSchema.index({ post: 1, createdAt: -1 });
CommentSchema.index({ author: 1, createdAt: -1 });
CommentSchema.index({ parentComment: 1, createdAt: 1 });
CommentSchema.index({ isDeleted: 1 });
CommentSchema.index({ status: 1 });

// Middleware to update post comment count
CommentSchema.post('save', async function () {
    if (this.isNew && !this.isDeleted && this.status === 'active') {
        const Post = mongoose.model('Post');
        await Post.findByIdAndUpdate(this.post, {
            $inc: { commentCount: 1 }
        });
    }
});

CommentSchema.pre('findOneAndUpdate', async function (next) {
    const update: any = this.getUpdate();

    // If comment is being soft deleted
    if (update.isDeleted === true) {
        const comment = await this.model.findOne(this.getQuery());
        if (comment && !comment.isDeleted) {
            const Post = mongoose.model('Post');
            await Post.findByIdAndUpdate(comment.post, {
                $inc: { commentCount: -1 }
            });
        }
    }

    // If comment is being restored
    if (update.isDeleted === false) {
        const comment = await this.model.findOne(this.getQuery());
        if (comment && comment.isDeleted) {
            const Post = mongoose.model('Post');
            await Post.findByIdAndUpdate(comment.post, {
                $inc: { commentCount: 1 }
            });
        }
    }

    // next();
});

// Static Methods
CommentSchema.statics.findActiveCommentsByPost = async function (
    postId: string,
    page: number = 1,
    limit: number = 20
): Promise<{ comments: IComment[]; total: number; pages: number }> {
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
        this.find({
            post: postId,
            parentComment: null,
            isDeleted: false,
            status: 'active',
        })
            .populate('author', 'username email avatar')
            .populate({
                path: 'replies',
                match: { isDeleted: false, status: 'active' },
                options: { sort: { createdAt: 1 } },
                populate: {
                    path: 'author',
                    select: 'username email avatar',
                },
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        this.countDocuments({
            post: postId,
            parentComment: null,
            isDeleted: false,
            status: 'active',
        }),
    ]);

    return {
        comments,
        total,
        pages: Math.ceil(total / limit),
    };
};

CommentSchema.statics.findReplies = async function (
    parentId: string
): Promise<IComment[]> {
    return this.find({
        parentComment: parentId,
        isDeleted: false,
        status: 'active',
    })
        .populate('author', 'username email avatar')
        .sort({ createdAt: 1 })
        .lean();
};

CommentSchema.statics.softDelete = async function (
    commentId: string,
    deletedBy?: string
): Promise<IComment | null> {
    const updateData: any = {
        isDeleted: true,
        deletedAt: new Date(),
    };

    if (deletedBy) {
        updateData.deletedBy = deletedBy;
    }

    const comment = await this.findByIdAndUpdate(
        commentId,
        updateData,
        { new: true }
    ).populate('author', 'username email');

    if (comment) {
        // Also soft delete all replies
        await this.updateMany(
            { parentComment: commentId },
            updateData
        );
    }

    return comment;
};

CommentSchema.statics.restore = async function (
    commentId: string
): Promise<IComment | null> {
    const comment = await this.findByIdAndUpdate(
        commentId,
        {
            isDeleted: false,
            deletedAt: null,
            deletedBy: null,
        },
        { new: true }
    ).populate('author', 'username email');

    if (comment) {
        // Also restore all replies
        await this.updateMany(
            { parentComment: commentId },
            {
                isDeleted: false,
                deletedAt: null,
                deletedBy: null,
            }
        );
    }

    return comment;
};

// Instance Methods
CommentSchema.methods.toggleLike = async function (userId: string): Promise<boolean> {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Check if already liked
    const hasLiked = this.likes.some((id: mongoose.Types.ObjectId) =>
        id.equals(userObjectId)
    );

    if (hasLiked) {
        // Remove like
        this.likes = this.likes.filter((id: mongoose.Types.ObjectId) =>
            !id.equals(userObjectId)
        );
        await this.save();
        return false;
    } else {
        // Add like and remove dislike if exists
        this.likes.push(userObjectId);
        this.dislikes = this.dislikes.filter((id: mongoose.Types.ObjectId) =>
            !id.equals(userObjectId)
        );
        await this.save();
        return true;
    }
};

CommentSchema.methods.toggleDislike = async function (userId: string): Promise<boolean> {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Check if already disliked
    const hasDisliked = this.dislikes.some((id: mongoose.Types.ObjectId) =>
        id.equals(userObjectId)
    );

    if (hasDisliked) {
        // Remove dislike
        this.dislikes = this.dislikes.filter((id: mongoose.Types.ObjectId) =>
            !id.equals(userObjectId)
        );
        await this.save();
        return false;
    } else {
        // Add dislike and remove like if exists
        this.dislikes.push(userObjectId);
        this.likes = this.likes.filter((id: mongoose.Types.ObjectId) =>
            !id.equals(userObjectId)
        );
        await this.save();
        return true;
    }
};

CommentSchema.methods.reportSpam = async function (
    reporterId: string,
    reason: string
): Promise<void> {
    const reporterObjectId = new mongoose.Types.ObjectId(reporterId);

    // Check if already reported by this user
    const alreadyReported = this.spamReports.some(
        (report: any) => report.reporter.equals(reporterObjectId)
    );

    if (!alreadyReported) {
        this.spamReports.push({
            reporter: reporterObjectId,
            reason,
            createdAt: new Date(),
        });

        // Automatically flag if multiple reports
        if (this.spamReports.length >= 3) {
            this.status = 'flagged';
        }

        await this.save();
    }
};

CommentSchema.methods.canEdit = function (userId: string): boolean {
    if (!this.author) return false;

    const authorId = this.author instanceof mongoose.Types.ObjectId
        ? this.author.toString()
        : this.author._id.toString();

    return authorId === userId;
};

CommentSchema.methods.canDelete = function (userId: string, userRole: string): boolean {
    if (userRole === 'admin') return true;

    if (!this.author) return false;

    const authorId = this.author instanceof mongoose.Types.ObjectId
        ? this.author.toString()
        : this.author._id.toString();

    return authorId === userId;
};

// Pre-save middleware to handle editing
// CommentSchema.pre('save', function(next) {
//   if (this.isModified('content') && !this.isNew) {
//     this.isEdited = true;
//     this.editedAt = new Date();
//   }
//   next();
// });

// Query middleware to exclude deleted comments by default
// CommentSchema.pre(/^find/, function(next) {
//   if (this.getOptions().includeDeleted !== true) {
//     this.where({ isDeleted: false });
//   }
//   next();
// });

const Comment: ICommentModel = mongoose.model<IComment, ICommentModel>('Comment', CommentSchema);

export default Comment;