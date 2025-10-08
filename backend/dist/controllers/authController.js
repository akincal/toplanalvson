"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const authService_1 = require("../services/authService");
class AuthController {
    static async register(req, res) {
        try {
            const { email, password, first_name, last_name, phone } = req.body;
            const result = await authService_1.AuthService.register({
                email,
                password,
                first_name,
                last_name,
                phone
            });
            const response = {
                success: true,
                data: result,
                message: 'User registered successfully'
            };
            res.status(201).json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: error instanceof Error ? error.message : 'Registration failed'
            };
            res.status(400).json(response);
        }
    }
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            const result = await authService_1.AuthService.login(email, password);
            const response = {
                success: true,
                data: result,
                message: 'Login successful'
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: error instanceof Error ? error.message : 'Login failed'
            };
            res.status(401).json(response);
        }
    }
    static async getProfile(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: 'Unauthorized' });
            }
            const user = await authService_1.AuthService.getUserById(req.user.user_id);
            if (!user) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }
            const response = {
                success: true,
                data: user
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to get profile'
            };
            res.status(500).json(response);
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=authController.js.map