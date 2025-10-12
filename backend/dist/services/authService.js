"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../config/database"));
class AuthService {
    static async register(userData) {
        const client = await database_1.default.connect();
        try {
            const normalizedPhone = userData.phone && userData.phone.trim() !== ''
                ? userData.phone.trim()
                : null;
            const existingUser = await client.query('SELECT user_id FROM users WHERE email = $1', [userData.email]);
            if (existingUser.rows.length > 0) {
                throw new Error('User already exists');
            }
            const hashedPassword = await bcryptjs_1.default.hash(userData.password, 10);
            const result = await client.query(`INSERT INTO users (email, password, first_name, last_name, phone) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at`, [userData.email, hashedPassword, userData.first_name, userData.last_name, normalizedPhone]);
            const user = result.rows[0];
            const token = jsonwebtoken_1.default.sign({ user_id: user.user_id, email: user.email, is_admin: user.is_admin }, process.env.JWT_SECRET || 'your_jwt_secret_key_here', { expiresIn: '24h' });
            return { user, token };
        }
        finally {
            client.release();
        }
    }
    static async login(email, password) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
            if (result.rows.length === 0) {
                throw new Error('Invalid credentials');
            }
            const user = result.rows[0];
            const isValidPassword = await bcryptjs_1.default.compare(password, user.password);
            if (!isValidPassword) {
                throw new Error('Invalid credentials');
            }
            const token = jsonwebtoken_1.default.sign({ user_id: user.user_id, email: user.email, is_admin: user.is_admin }, process.env.JWT_SECRET || 'your_jwt_secret_key_here', { expiresIn: '24h' });
            const { password: _, ...userWithoutPassword } = user;
            return { user: userWithoutPassword, token };
        }
        finally {
            client.release();
        }
    }
    static async getUserById(userId) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query('SELECT user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at FROM users WHERE user_id = $1', [userId]);
            return result.rows[0] || null;
        }
        finally {
            client.release();
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map