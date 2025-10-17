import { PoolClient } from 'pg';
import pool from '../config/database';
import { Address } from '../types';

export interface AddressInput {
  title: string;
  full_address: string;
  city: string;
  postal_code?: string | null;
  is_default?: boolean;
}

export interface AddressUpdateInput {
  title?: string;
  full_address?: string;
  city?: string;
  postal_code?: string | null;
  is_default?: boolean;
}

export class AddressService {
  private static mapAddress(row: any): Address {
    return {
      address_id: row.address_id,
      user_id: row.user_id,
      title: row.title,
      full_address: row.full_address,
      city: row.city,
      postal_code: row.postal_code ?? undefined,
      is_default: row.is_default,
      created_at: row.created_at
    };
  }

  private static async ensureUserHasDefault(client: PoolClient, userId: number) {
    const defaultCheck = await client.query(
      'SELECT address_id FROM addresses WHERE user_id = $1 AND is_default = true LIMIT 1',
      [userId]
    );

    if ((defaultCheck.rowCount ?? 0) > 0) {
      return;
    }

    const fallback = await client.query(
      `SELECT address_id FROM addresses 
       WHERE user_id = $1 
       ORDER BY created_at ASC 
       LIMIT 1`,
      [userId]
    );

    if ((fallback.rowCount ?? 0) > 0) {
      await client.query('UPDATE addresses SET is_default = true WHERE address_id = $1', [
        fallback.rows[0].address_id
      ]);
    }
  }

  static async getUserAddresses(userId: number): Promise<Address[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT address_id, user_id, title, full_address, city, postal_code, is_default, created_at
         FROM addresses
         WHERE user_id = $1
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
      );
      return result.rows.map((row) => this.mapAddress(row));
    } finally {
      client.release();
    }
  }

  static async createAddress(userId: number, payload: AddressInput): Promise<Address> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const countResult = await client.query(
        'SELECT COUNT(*)::int AS count FROM addresses WHERE user_id = $1',
        [userId]
      );
      const existingCount: number = countResult.rows[0]?.count ?? 0;

      const sanitizedPostal = payload.postal_code?.trim() || null;
      const shouldBeDefault =
        payload.is_default === true || existingCount === 0;

      if (shouldBeDefault) {
        await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
      }

      const result = await client.query(
        `INSERT INTO addresses (user_id, title, full_address, city, postal_code, is_default)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING address_id, user_id, title, full_address, city, postal_code, is_default, created_at`,
        [
          userId,
          payload.title.trim(),
          payload.full_address.trim(),
          payload.city.trim(),
          sanitizedPostal,
          shouldBeDefault
        ]
      );

      await client.query('COMMIT');
      return this.mapAddress(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async updateAddress(
    userId: number,
    addressId: number,
    payload: AddressUpdateInput
  ): Promise<Address> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const existing = await client.query(
        `SELECT address_id, user_id, title, full_address, city, postal_code, is_default, created_at
         FROM addresses
         WHERE address_id = $1 AND user_id = $2`,
        [addressId, userId]
      );

      if (existing.rowCount === 0) {
        throw new Error('Address not found');
      }

      const existingRow = existing.rows[0];

      const updates: string[] = [];
      const values: Array<string | boolean | null | number> = [];
      let paramIndex = 1;

      if (payload.title !== undefined) {
        updates.push(`title = $${paramIndex++}`);
        values.push(payload.title.trim());
      }

      if (payload.full_address !== undefined) {
        updates.push(`full_address = $${paramIndex++}`);
        values.push(payload.full_address.trim());
      }

      if (payload.city !== undefined) {
        updates.push(`city = $${paramIndex++}`);
        values.push(payload.city.trim());
      }

      if (payload.postal_code !== undefined) {
        updates.push(`postal_code = $${paramIndex++}`);
        const normalizedPostal = payload.postal_code?.trim() || null;
        values.push(normalizedPostal);
      }

      let willBeDefault: boolean | undefined;
      if (payload.is_default !== undefined) {
        willBeDefault = payload.is_default;
        updates.push(`is_default = $${paramIndex++}`);
        values.push(payload.is_default);
      }

      if (willBeDefault === true) {
        await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1 AND address_id <> $2', [
          userId,
          addressId
        ]);
      }

      if (updates.length === 0) {
        await client.query('ROLLBACK');
        return this.mapAddress(existingRow);
      }

      values.push(addressId);
      const result = await client.query(
        `UPDATE addresses
         SET ${updates.join(', ')}
         WHERE address_id = $${paramIndex}
         RETURNING address_id, user_id, title, full_address, city, postal_code, is_default, created_at`,
        values
      );

      if (willBeDefault !== true && existingRow.is_default) {
        await this.ensureUserHasDefault(client, userId);
      }

      await client.query('COMMIT');
      return this.mapAddress(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async deleteAddress(userId: number, addressId: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const existing = await client.query(
        `SELECT is_default FROM addresses WHERE address_id = $1 AND user_id = $2`,
        [addressId, userId]
      );

      if (existing.rowCount === 0) {
        throw new Error('Address not found');
      }

      const wasDefault: boolean = existing.rows[0].is_default;

      await client.query('DELETE FROM addresses WHERE address_id = $1 AND user_id = $2', [
        addressId,
        userId
      ]);

      if (wasDefault) {
        await this.ensureUserHasDefault(client, userId);
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async setDefaultAddress(userId: number, addressId: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const existing = await client.query(
        `SELECT address_id FROM addresses WHERE address_id = $1 AND user_id = $2`,
        [addressId, userId]
      );

      if (existing.rowCount === 0) {
        throw new Error('Address not found');
      }

      await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
      await client.query('UPDATE addresses SET is_default = true WHERE address_id = $1', [addressId]);

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
