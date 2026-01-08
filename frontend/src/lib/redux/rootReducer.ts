import { combineReducers } from "@reduxjs/toolkit";
import authReducer from './slices/authSlice';
import postReducer from './slices/postSlice';
import commentReducer from './slices/commentSlice';
import adminReducer from './slices/adminSlice';

export default combineReducers({
    auth: authReducer,
    posts: postReducer,
    comments: commentReducer,
    admin: adminReducer
});
