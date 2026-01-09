// // "use client"

// import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import axios from '../../api/axios';

// interface User {
//   id: string;
//   username: string;
//   email: string;
//   role: 'admin' | 'user';
// }

// interface AuthState {
//   user: User | null;
//   token: string | null;
//   refreshToken: string | null;
//   isAuthenticated: boolean;
//   loading: boolean;
//   error: string | null;
// }

// const getToken = () => {
//   if (typeof window !== 'undefined') {
//     return localStorage.getItem('token');
//   }
//   return null;
// };

// const getRefreshToken = () => {
//   if (typeof window !== 'undefined') {
//     return localStorage.getItem('refreshToken');
//   }
//   return null;
// };

// const initialState: AuthState = {
//   user: null,
//   token: getToken(),
//   refreshToken: getRefreshToken(),
//   isAuthenticated: !!getToken(),
//   loading: false,
//   error: null
// };

// export const login = createAsyncThunk(
//   'auth/login',
//   async (credentials: { email: string; password: string }, { rejectWithValue }) => {
//     try {
//       const response = await axios.post('/auth/login', credentials);
//       const { user, token, refreshToken } = response.data;
      
//       localStorage.setItem('token', token);
//       localStorage.setItem('refreshToken', refreshToken);
      
//       return { user, token, refreshToken };
//     } catch (error: any) {
//       return rejectWithValue(error.response?.data?.message || 'Login failed');
//     }
//   }
// );

// const commentSlice = createSlice({
//   name: 'auth',
//   initialState,
//   reducers: {
//     logout: (state) => {
//       localStorage.removeItem('token');
//       localStorage.removeItem('refreshToken');
//       state.user = null;
//       state.token = null;
//       state.refreshToken = null;
//       state.isAuthenticated = false;
//     },
//     setUser: (state, action: PayloadAction<User>) => {
//       state.user = action.payload;
//       state.isAuthenticated = true;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(login.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(login.fulfilled, (state, action) => {
//         state.loading = false;
//         state.user = action.payload.user;
//         state.token = action.payload.token;
//         state.refreshToken = action.payload.refreshToken;
//         state.isAuthenticated = true;
//       })
//       .addCase(login.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       });
//   }
// });

// export const { logout, setUser } = commentSlice.actions;
// export default commentSlice.reducer;


import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';

// Types
interface Post {
  _id: string;
  title: string;
  content: string;
  excerpt?: string;
  slug: string;
  author: {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
  };
  image?: string;
  status: 'published' | 'draft' | 'archived';
  isDeleted: boolean;
  views: number;
  likes: number;
  comments: number;
  tags: string[];
  category: string;
  createdAt: string;
  updatedAt: string;
}

interface PostState {
  // Posts list
  posts: Post[];
  totalPosts: number;
  currentPage: number;
  totalPages: number;
  
  // Single post
  currentPost: Post | null;
  
  // User posts
  userPosts: Post[];
  userTotalPosts: number;
  userCurrentPage: number;
  userTotalPages: number;
  
  // Loading states
  loading: boolean;
  loadingSingle: boolean;
  loadingUserPosts: boolean;
  
  // Error states
  error: string | null;
  errorSingle: string | null;
  errorUserPosts: string | null;
  
  // Form state
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}

const initialState: PostState = {
  posts: [],
  totalPosts: 0,
  currentPage: 1,
  totalPages: 1,
  
  currentPost: null,
  
  userPosts: [],
  userTotalPosts: 0,
  userCurrentPage: 1,
  userTotalPages: 1,
  
  loading: false,
  loadingSingle: false,
  loadingUserPosts: false,
  
  error: null,
  errorSingle: null,
  errorUserPosts: null,
  
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
};

// ================ PUBLIC POSTS ================
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (params: { 
    page?: number; 
    limit?: number; 
    search?: string;
    category?: string;
    tag?: string;
    author?: string;
    sort?: 'latest' | 'popular' | 'trending';
  }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/posts', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
    }
  }
);

export const fetchPostBySlug = createAsyncThunk(
  'posts/fetchPostBySlug',
  async (slug: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/${slug}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch post');
    }
  }
);

export const fetchTrendingPosts = createAsyncThunk(
  'posts/fetchTrendingPosts',
  async (limit: number = 5, { rejectWithValue }) => {
    try {
      const response = await axios.get('/posts/trending', { params: { limit } });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trending posts');
    }
  }
);

export const fetchRelatedPosts = createAsyncThunk(
  'posts/fetchRelatedPosts',
  async ({ postId, limit = 4 }: { postId: string; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/${postId}/related`, { params: { limit } });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch related posts');
    }
  }
);

// ================ USER POSTS ================
export const fetchUserPosts = createAsyncThunk(
  'posts/fetchUserPosts',
  async (params: { 
    userId?: string;
    page?: number; 
    limit?: number;
    status?: 'published' | 'draft' | 'archived';
  }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/posts/user', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user posts');
    }
  }
);

// ================ POST ACTIONS ================
export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData: FormData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/posts', postData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create post');
    }
  }
);

export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async ({ id, postData }: { id: string; postData: FormData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/posts/${id}`, postData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update post');
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`/posts/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
    }
  }
);

export const toggleLikePost = createAsyncThunk(
  'posts/toggleLikePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/posts/${postId}/like`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle like');
    }
  }
);

export const incrementViews = createAsyncThunk(
  'posts/incrementViews',
  async (postId: string, { rejectWithValue }) => {
    try {
      await axios.post(`/posts/${postId}/view`);
      return postId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to increment views');
    }
  }
);

// ================ SLICE ================
const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearPostError: (state) => {
      state.error = null;
      state.errorSingle = null;
      state.errorUserPosts = null;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
    resetPostState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // ========== FETCH POSTS ==========
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload.posts;
        state.totalPosts = action.payload.total;
        state.currentPage = action.payload.page;
        state.totalPages = action.payload.pages;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // ========== FETCH SINGLE POST ==========
      .addCase(fetchPostBySlug.pending, (state) => {
        state.loadingSingle = true;
        state.errorSingle = null;
      })
      .addCase(fetchPostBySlug.fulfilled, (state, action) => {
        state.loadingSingle = false;
        state.currentPost = action.payload;
      })
      .addCase(fetchPostBySlug.rejected, (state, action) => {
        state.loadingSingle = false;
        state.errorSingle = action.payload as string;
      })
      
      // ========== FETCH TRENDING POSTS ==========
      .addCase(fetchTrendingPosts.fulfilled, (state, action) => {
        // Store trending posts separately or merge with existing posts
      })
      
      // ========== FETCH USER POSTS ==========
      .addCase(fetchUserPosts.pending, (state) => {
        state.loadingUserPosts = true;
        state.errorUserPosts = null;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.loadingUserPosts = false;
        state.userPosts = action.payload.posts;
        state.userTotalPosts = action.payload.total;
        state.userCurrentPage = action.payload.page;
        state.userTotalPages = action.payload.pages;
      })
      .addCase(fetchUserPosts.rejected, (state, action) => {
        state.loadingUserPosts = false;
        state.errorUserPosts = action.payload as string;
      })
      
      // ========== CREATE POST ==========
      .addCase(createPost.pending, (state) => {
        state.isCreating = true;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isCreating = false;
        state.posts.unshift(action.payload);
        state.userPosts.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      })
      
      // ========== UPDATE POST ==========
      .addCase(updatePost.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.isUpdating = false;
        
        // Update in posts list
        const postIndex = state.posts.findIndex(post => post._id === action.payload._id);
        if (postIndex !== -1) {
          state.posts[postIndex] = action.payload;
        }
        
        // Update in user posts list
        const userPostIndex = state.userPosts.findIndex(post => post._id === action.payload._id);
        if (userPostIndex !== -1) {
          state.userPosts[userPostIndex] = action.payload;
        }
        
        // Update current post if it's the one being updated
        if (state.currentPost && state.currentPost._id === action.payload._id) {
          state.currentPost = action.payload;
        }
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      
      // ========== DELETE POST ==========
      .addCase(deletePost.pending, (state) => {
        state.isDeleting = true;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.posts = state.posts.filter(post => post._id !== action.payload);
        state.userPosts = state.userPosts.filter(post => post._id !== action.payload);
        
        if (state.currentPost && state.currentPost._id === action.payload) {
          state.currentPost = null;
        }
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      })
      
      // ========== TOGGLE LIKE ==========
      .addCase(toggleLikePost.fulfilled, (state, action) => {
        const { postId, liked, likeCount } = action.payload;
        
        // Update in posts list
        const postIndex = state.posts.findIndex(post => post._id === postId);
        if (postIndex !== -1) {
          state.posts[postIndex].likes = likeCount;
        }
        
        // Update in user posts list
        const userPostIndex = state.userPosts.findIndex(post => post._id === postId);
        if (userPostIndex !== -1) {
          state.userPosts[userPostIndex].likes = likeCount;
        }
        
        // Update current post
        if (state.currentPost && state.currentPost._id === postId) {
          state.currentPost.likes = likeCount;
        }
      })
      
      // ========== INCREMENT VIEWS ==========
      .addCase(incrementViews.fulfilled, (state, action) => {
        const postId = action.payload;
        
        // Update in posts list
        const postIndex = state.posts.findIndex(post => post._id === postId);
        if (postIndex !== -1) {
          state.posts[postIndex].views += 1;
        }
        
        // Update in user posts list
        const userPostIndex = state.userPosts.findIndex(post => post._id === postId);
        if (userPostIndex !== -1) {
          state.userPosts[userPostIndex].views += 1;
        }
        
        // Update current post
        if (state.currentPost && state.currentPost._id === postId) {
          state.currentPost.views += 1;
        }
      });
  },
});

export const { clearPostError, clearCurrentPost, resetPostState } = postSlice.actions;
export default postSlice.reducer;