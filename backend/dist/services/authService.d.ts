import { User } from '../types';
export declare class AuthService {
    static register(userData: {
        email: string;
        password: string;
        first_name: string;
        last_name: string;
        phone?: string;
    }): Promise<{
        user: Omit<User, 'password'>;
        token: string;
    }>;
    static login(email: string, password: string): Promise<{
        user: Omit<User, 'password'>;
        token: string;
    }>;
    static getUserById(userId: number): Promise<Omit<User, 'password'> | null>;
}
//# sourceMappingURL=authService.d.ts.map