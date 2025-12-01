import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { JWTPayload, UserProfile } from '../types';
import { AddressService } from './addressService';

export class AuthService {
  static async register(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
  }): Promise<{ user: UserProfile; token: string }> {
    const client = await pool.connect();
    try {
      const normalizedPhone =
        userData.phone && userData.phone.trim() !== ''
          ? userData.phone.trim()
          : null;

      const existingUser = await client.query('SELECT user_id FROM users WHERE email = $1', [userData.email]);
      if (existingUser.rows.length > 0) {
        throw new Error('User already exists');
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);

      const result = await client.query(
        `INSERT INTO users (email, password, first_name, last_name, phone) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at`,
        [userData.email, hashedPassword, userData.first_name, userData.last_name, normalizedPhone]
      );

      const user = result.rows[0];
      const token = jwt.sign(
        { user_id: user.user_id, email: user.email, is_admin: user.is_admin } as JWTPayload,
        process.env.JWT_SECRET || 'your_jwt_secret_key_here',
        { expiresIn: '24h' }
      );

      const profile: UserProfile = {
        ...user,
        addresses: []
      };

      return { user: profile, token };
    } finally {
      client.release();
    }
  }

  static async login(email: string, password: string): Promise<{ user: UserProfile; token: string }> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        throw new Error('Invalid credentials');
      }

      const user = result.rows[0];
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      const token = jwt.sign(
        { user_id: user.user_id, email: user.email, is_admin: user.is_admin } as JWTPayload,
        process.env.JWT_SECRET || 'your_jwt_secret_key_here',
        { expiresIn: '24h' }
      );

      const { password: _, ...userWithoutPassword } = user;
      const addresses = await AddressService.getUserAddresses(user.user_id);

      return {
        user: {
          ...userWithoutPassword,
          addresses
        },
        token
      };
    } finally {
      client.release();
    }
  }

  static async getUserById(userId: number): Promise<UserProfile | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at FROM users WHERE user_id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const user = result.rows[0];
      const addresses = await AddressService.getUserAddresses(userId);

      return {
        ...user,
        addresses
      };
    } finally {
      client.release();
    }
  }

  static async updateProfile(
    userId: number,
    payload: { first_name?: string; last_name?: string; phone?: string | null }
  ): Promise<UserProfile> {
    const client = await pool.connect();
    try {
      const updates: string[] = [];
      const values: Array<string | null | number> = [];
      let paramIndex = 1;

      if (payload.first_name !== undefined) {
        updates.push(`first_name = $${paramIndex++}`);
        values.push(payload.first_name.trim());
      }

      if (payload.last_name !== undefined) {
        updates.push(`last_name = $${paramIndex++}`);
        values.push(payload.last_name.trim());
      }

      if (payload.phone !== undefined) {
        const sanitizedPhone = payload.phone && payload.phone.trim() !== '' ? payload.phone.trim() : null;
        updates.push(`phone = $${paramIndex++}`);
        values.push(sanitizedPhone);
      }

      if (!updates.length) {
        const currentUser = await this.getUserById(userId);
        if (!currentUser) {
          throw new Error('User not found');
        }
        return currentUser;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      values.push(userId);
      const result = await client.query(
        `UPDATE users
         SET ${updates.join(', ')}
         WHERE user_id = $${paramIndex}
         RETURNING user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at`,
        values
      );

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      const user = result.rows[0];
      const addresses = await AddressService.getUserAddresses(userId);

      return {
        ...user,
        addresses
      };
    } finally {
      client.release();
    }
  }

  static async getAllUsers(): Promise<UserProfile[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT user_id, email, first_name, last_name, phone, is_admin, created_at, updated_at
         FROM users
         ORDER BY created_at DESC`
      );

      const users = result.rows;

      const usersWithAddresses = await Promise.all(
        users.map(async (user) => {
          const addresses = await AddressService.getUserAddresses(user.user_id);
          return {
            ...user,
            addresses
          } as UserProfile;
        })
      );

      return usersWithAddresses;
    } finally {
      client.release();
    }
  }
}
