'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface StatusToggleProps {
    isActive: boolean;
    onToggle: (active: boolean) => Promise<void> | void;
}

const StatusToggle = ({ isActive, onToggle }: StatusToggleProps) => {
    const [loading, setLoading] = useState(false);

    const handleToggle = async () => {
        setLoading(true);
        try {
            await onToggle(!isActive);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center">
                <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <button
            onClick={handleToggle}
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${isActive
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-red-100 text-red-800 hover:bg-red-200'
                }`}
        >
            {isActive ? (
                <>
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                    Active
                </>
            ) : (
                <>
                    <XCircle className="mr-1.5 h-3.5 w-3.5" />
                    Inactive
                </>
            )}
        </button>
    );
};

export default StatusToggle;