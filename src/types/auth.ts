export type UserRole = 'owner' | 'cashier';

export interface UserProfile {
    id: string;
    full_name: string;
    role: UserRole;
    is_active: boolean;
    created_at: string;
}
