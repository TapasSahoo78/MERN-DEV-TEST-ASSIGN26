'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    X,
    User,
    Mail,
    Lock,
    Shield,
    Globe,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

const schema = yup.object({
    username: yup
        .string()
        .required('Username is required')
        .min(3, 'Username must be at least 3 characters')
        .max(50, 'Username cannot exceed 50 characters'),
    email: yup
        .string()
        .required('Email is required')
        .email('Invalid email format'),
    role: yup
        .string()
        .required('Role is required')
        .oneOf(['admin', 'user', 'moderator'], 'Invalid role'),
    isActive: yup.boolean().default(true),
    emailVerified: yup.boolean().default(false),
});

type FormData = yup.InferType<typeof schema>;

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    user?: any;
    onSubmit: (data: FormData) => void;
}

const UserModal = ({ isOpen, onClose, user, onSubmit }: UserModalProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormData>({
        resolver: yupResolver(schema),
        defaultValues: {
            role: 'user',
            isActive: true,
            emailVerified: false,
        },
    });

    useEffect(() => {
        if (user) {
            reset({
                username: user.username,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                emailVerified: user.emailVerified,
            });
        } else {
            reset({
                username: '',
                email: '',
                role: 'user',
                isActive: true,
                emailVerified: false,
            });
        }
        setPassword('');
        setConfirmPassword('');
        setPasswordError('');
    }, [user, reset]);

    if (!isOpen) return null;

    const handleFormSubmit = async (data: FormData) => {
        if (!user && (!password || !confirmPassword)) {
            setPasswordError('Password is required for new users');
            return;
        }

        if (password !== confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            const userData = { ...data };
            if (password) {
                (userData as any).password = password;
            }
            await onSubmit(userData);
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
                    onClick={onClose}
                />

                {/* Modal panel */}
                <div className="inline-block transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:align-middle">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium leading-6 text-gray-900">
                                {user ? 'Edit User' : 'Create New User'}
                            </h3>
                            <button
                                onClick={onClose}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(handleFormSubmit)} className="mt-6 space-y-4">
                            {/* Username */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <div className="flex items-center">
                                        <User className="mr-2 h-4 w-4" />
                                        Username
                                    </div>
                                </label>
                                <input
                                    {...register('username')}
                                    type="text"
                                    className={`mt-1 block w-full rounded-lg border ${errors.username ? 'border-red-300' : 'border-gray-300'
                                        } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                    placeholder="johndoe"
                                />
                                {errors.username && (
                                    <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <div className="flex items-center">
                                        <Mail className="mr-2 h-4 w-4" />
                                        Email Address
                                    </div>
                                </label>
                                <input
                                    {...register('email')}
                                    type="email"
                                    className={`mt-1 block w-full rounded-lg border ${errors.email ? 'border-red-300' : 'border-gray-300'
                                        } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                    placeholder="john@example.com"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                                )}
                            </div>

                            {/* Password (only for new users) */}
                            {!user && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">
                                            <div className="flex items-center">
                                                <Lock className="mr-2 h-4 w-4" />
                                                Password
                                            </div>
                                        </label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                setPasswordError('');
                                            }}
                                            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            placeholder="••••••••"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">
                                            Confirm Password
                                        </label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => {
                                                setConfirmPassword(e.target.value);
                                                setPasswordError('');
                                            }}
                                            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            placeholder="••••••••"
                                        />
                                        {passwordError && (
                                            <p className="mt-1 text-sm text-red-600">{passwordError}</p>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Role */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <div className="flex items-center">
                                        <Shield className="mr-2 h-4 w-4" />
                                        Role
                                    </div>
                                </label>
                                <select
                                    {...register('role')}
                                    className={`mt-1 block w-full rounded-lg border ${errors.role ? 'border-red-300' : 'border-gray-300'
                                        } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                >
                                    <option value="user">User</option>
                                    <option value="moderator">Moderator</option>
                                    <option value="admin">Administrator</option>
                                </select>
                                {errors.role && (
                                    <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                                )}
                            </div>

                            {/* Status */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        <div className="flex items-center">
                                            <Globe className="mr-2 h-4 w-4" />
                                            Status
                                        </div>
                                    </label>
                                    <div className="mt-2 flex items-center">
                                        <input
                                            type="checkbox"
                                            {...register('isActive')}
                                            id="isActive"
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                                            Active
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        <div className="flex items-center">
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Email Verified
                                        </div>
                                    </label>
                                    <div className="mt-2 flex items-center">
                                        <input
                                            type="checkbox"
                                            {...register('emailVerified')}
                                            id="emailVerified"
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <label htmlFor="emailVerified" className="ml-2 text-sm text-gray-700">
                                            Verified
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Permissions */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Permissions
                                </label>
                                <div className="mt-2 space-y-2">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="createPosts"
                                            defaultChecked
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <label htmlFor="createPosts" className="ml-2 text-sm text-gray-700">
                                            Can create posts
                                        </label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="createComments"
                                            defaultChecked
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <label htmlFor="createComments" className="ml-2 text-sm text-gray-700">
                                            Can create comments
                                        </label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="moderateContent"
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <label htmlFor="moderateContent" className="ml-2 text-sm text-gray-700">
                                            Can moderate content
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Modal footer */}
                    <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                        <button
                            type="submit"
                            onClick={handleSubmit(handleFormSubmit)}
                            disabled={isLoading}
                            className="inline-flex w-full justify-center rounded-lg border border-transparent bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-base font-medium text-white shadow-sm hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                            {isLoading ? (
                                <div className="flex items-center">
                                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                    {user ? 'Updating...' : 'Creating...'}
                                </div>
                            ) : (
                                user ? 'Update User' : 'Create User'
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-3 inline-flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserModal;