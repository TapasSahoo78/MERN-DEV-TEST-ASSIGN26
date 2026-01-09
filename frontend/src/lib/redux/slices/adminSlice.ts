import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';

// Types
interface User {
  _id: string;
  username: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface Post {
  _id: string;
  title: string;
  excerpt?: string;
  content: string;
  slug: string;
  author: {
    _id: string;
    username: string;
    email: string;
  };
  image?: string;
  status: 'published' | 'draft' | 'archived';
  isDeleted: boolean;
  views: number;
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    username: string;
    email: string;
  };
  post: {
    _id: string;
    title: string;
    slug: string;
  };
  likes: number;
  dislikes: number;
  status: 'active' | 'flagged' | 'hidden' | 'pending';
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  usersToday: number;
  postsToday: number;
  recentUsers: User[];
}

interface AdminState {
  // Dashboard
  stats: DashboardStats | null;
  
  // Users
  users: User[];
  usersLoading: boolean;
  usersError: string | null;
  
  // Posts
  posts: Post[];
  postsLoading: boolean;
  postsError: string | null;
  
  // Comments
  comments: Comment[];
  commentsLoading: boolean;
  commentsError: string | null;
  
  // General
  loading: boolean;
  error: string | null;
}

const initialState: AdminState = {
  stats: null,
  users: [],
  usersLoading: false,
  usersError: null,
  posts: [],
  postsLoading: false,
  postsError: null,
  comments: [],
  commentsLoading: false,
  commentsError: null,
  loading: false,
  error: null,
};

// ================ DASHBOARD ================
export const fetchDashboardStats = createAsyncThunk(
  'admin/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/dashboard/stats');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

// ================ USERS ================
export const fetchAllUsers = createAsyncThunk(
  'admin/fetchAllUsers',
  async (params: { page?: number; limit?: number; search?: string; role?: string }, 
    { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/users', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchUserById = createAsyncThunk(
  'admin/fetchUserById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/admin/users/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user');
    }
  }
);

export const updateUser = createAsyncThunk(
  'admin/updateUser',
  async ({ id, data }: { id: string; data: Partial<User> }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/admin/users/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

export const toggleUserStatus = createAsyncThunk(
  'admin/toggleUserStatus',
  async ({ id, isActive }: { id: string; isActive: boolean }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/admin/users/${id}/status`, { isActive });
      return { id, isActive };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle user status');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'admin/deleteUser',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`/admin/users/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
    }
  }
);

// ================ POSTS ================
export const fetchAllPosts = createAsyncThunk(
  'admin/fetchAllPosts',
  async (params: { page?: number; limit?: number; search?: string; author?: string }, 
    { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/posts', { params });
      return response.data.data.posts;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
    }
  }
);

export const fetchPostById = createAsyncThunk(
  'admin/fetchPostById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/admin/posts/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch post');
    }
  }
);

export const deletePost = createAsyncThunk(
  'admin/deletePost',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`/admin/posts/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
    }
  }
);

export const togglePostStatus = createAsyncThunk(
  'admin/togglePostStatus',
  async ({ id, isDeleted }: { id: string; isDeleted: boolean }, { rejectWithValue }) => {
    try {
      await axios.patch(`/admin/posts/${id}/status`, { isDeleted });
      return { id, isDeleted };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle post status');
    }
  }
);

// ================ COMMENTS ================
export const fetchAllComments = createAsyncThunk(
  'admin/fetchAllComments',
  async (params: { page?: number; limit?: number; search?: string; post?: string; author?: string }, 
    { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/comments', { params });
      return response.data.data.comments;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch comments');
    }
  }
);

export const deleteComment = createAsyncThunk(
  'admin/deleteComment',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`/admin/comments/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete comment');
    }
  }
);

export const updateCommentStatus = createAsyncThunk(
  'admin/updateCommentStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      await axios.patch(`/admin/comments/${id}/status`, { status });
      return { id, status };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update comment status');
    }
  }
);

// ================ SLICE ================
const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
      state.usersError = null;
      state.postsError = null;
      state.commentsError = null;
    },
    resetAdminState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // ========== DASHBOARD ==========
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // ========== USERS ==========
      .addCase(fetchAllUsers.pending, (state) => {
        state.usersLoading = true;
        state.usersError = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.usersLoading = false;
        state.users = action.payload.users || action.payload;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.usersLoading = false;
        state.usersError = action.payload as string;
      })
      
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        // Update user in list or add if not exists
        const index = state.users.findIndex(user => user._id === action.payload._id);
        if (index !== -1) {
          state.users[index] = action.payload;
        } else {
          state.users.push(action.payload);
        }
      })
      
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(user => user._id === action.payload._id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      
      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        const index = state.users.findIndex(user => user._id === action.payload.id);
        if (index !== -1) {
          state.users[index].isActive = action.payload.isActive;
        }
      })
      
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(user => user._id !== action.payload);
      })
      
      // ========== POSTS ==========
      .addCase(fetchAllPosts.pending, (state) => {
        state.postsLoading = true;
        state.postsError = null;
      })
      .addCase(fetchAllPosts.fulfilled, (state, action) => {
        state.postsLoading = false;
        state.posts = action.payload;
      })
      .addCase(fetchAllPosts.rejected, (state, action) => {
        state.postsLoading = false;
        state.postsError = action.payload as string;
      })
      
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(post => post._id !== action.payload);
      })
      
      .addCase(togglePostStatus.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post._id === action.payload.id);
        if (index !== -1) {
          state.posts[index].isDeleted = action.payload.isDeleted;
          state.posts[index].status = action.payload.isDeleted ? 'archived' : 'published';
        }
      })
      
      // ========== COMMENTS ==========
      .addCase(fetchAllComments.pending, (state) => {
        state.commentsLoading = true;
        state.commentsError = null;
      })
      .addCase(fetchAllComments.fulfilled, (state, action) => {
        state.commentsLoading = false;
        state.comments = action.payload;
      })
      .addCase(fetchAllComments.rejected, (state, action) => {
        state.commentsLoading = false;
        state.commentsError = action.payload as string;
      })
      
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.comments = state.comments.filter(comment => comment._id !== action.payload);
      })
      
      .addCase(updateCommentStatus.fulfilled, (state, action) => {
        const index = state.comments.findIndex(comment => comment._id === action.payload.id);
        if (index !== -1) {
          state.comments[index].status = action.payload.status;
        }
      });
  },
});

export const { clearAdminError, resetAdminState } = adminSlice.actions;
export default adminSlice.reducer;