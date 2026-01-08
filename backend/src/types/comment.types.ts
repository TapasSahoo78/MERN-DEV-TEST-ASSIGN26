import { Types } from 'mongoose';

export interface CreateCommentDto {
  content: string;
  postId: string;
  parentCommentId?: string;
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
  };
}

export interface UpdateCommentDto {
  content: string;
}

export interface CommentResponse {
  _id: string;
  content: string;
  author: {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
  };
  post: string;
  parentComment?: string;
  isEdited: boolean;
  editedAt?: Date;
  likes: string[];
  dislikes: string[];
  likeCount: number;
  dislikeCount: number;
  replyCount: number;
  status: 'active' | 'flagged' | 'hidden' | 'pending';
  createdAt: Date;
  updatedAt: Date;
  replies?: CommentResponse[];
  canEdit?: boolean;
  canDelete?: boolean;
}

export interface CommentStats {
  totalComments: number;
  totalReplies: number;
  activeComments: number;
  flaggedComments: number;
  hiddenComments: number;
  commentsToday: number;
}

export interface PaginatedComments {
  comments: CommentResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ReportCommentDto {
  reason: string;
}

export interface LikeDislikeResponse {
  liked: boolean;
  disliked: boolean;
  likeCount: number;
  dislikeCount: number;
}