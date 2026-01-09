import { Shield, User, UserCheck } from 'lucide-react';

interface RoleBadgeProps {
    role: string;
}

const RoleBadge = ({ role }: RoleBadgeProps) => {
    const getRoleConfig = (role: string) => {
        switch (role) {
            case 'admin':
                return {
                    icon: Shield,
                    bgColor: 'bg-purple-100',
                    textColor: 'text-purple-800',
                    borderColor: 'border-purple-200',
                    label: 'Admin',
                };
            case 'moderator':
                return {
                    icon: UserCheck,
                    bgColor: 'bg-blue-100',
                    textColor: 'text-blue-800',
                    borderColor: 'border-blue-200',
                    label: 'Moderator',
                };
            default:
                return {
                    icon: User,
                    bgColor: 'bg-gray-100',
                    textColor: 'text-gray-800',
                    borderColor: 'border-gray-200',
                    label: 'User',
                };
        }
    };

    const config = getRoleConfig(role);
    const Icon = config.icon;

    return (
        <div className={`inline-flex items-center rounded-full border ${config.borderColor} ${config.bgColor} px-3 py-1`}>
            <Icon className={`mr-1.5 h-3.5 w-3.5 ${config.textColor}`} />
            <span className={`text-xs font-medium ${config.textColor}`}>
                {config.label}
            </span>
        </div>
    );
};

export default RoleBadge;