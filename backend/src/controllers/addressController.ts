import { Request, Response } from 'express';
import { AddressService } from '../services/addressService';
import { ApiResponse } from '../types';

const parseAddressId = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export class AddressController {
  static async list(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    try {
      const addresses = await AddressService.getUserAddresses(req.user.user_id);
      const response: ApiResponse = {
        success: true,
        data: { addresses }
      };
      return res.json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to load addresses'
      });
    }
  }

  static async create(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    try {
      const address = await AddressService.createAddress(req.user.user_id, req.body);
      const addresses = await AddressService.getUserAddresses(req.user.user_id);

      const response: ApiResponse = {
        success: true,
        data: { address, addresses },
        message: 'Address created successfully'
      };
      return res.status(201).json(response);
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error?.message || 'Failed to create address'
      });
    }
  }

  static async update(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const addressId = parseAddressId(req.params.id);
    if (!addressId) {
      return res.status(400).json({ success: false, error: 'Invalid address id' });
    }

    try {
      const address = await AddressService.updateAddress(req.user.user_id, addressId, req.body);
      const addresses = await AddressService.getUserAddresses(req.user.user_id);

      const response: ApiResponse = {
        success: true,
        data: { address, addresses },
        message: 'Address updated successfully'
      };
      return res.json(response);
    } catch (error: any) {
      const status = error?.message === 'Address not found' ? 404 : 400;
      return res.status(status).json({
        success: false,
        error: error?.message || 'Failed to update address'
      });
    }
  }

  static async remove(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const addressId = parseAddressId(req.params.id);
    if (!addressId) {
      return res.status(400).json({ success: false, error: 'Invalid address id' });
    }

    try {
      await AddressService.deleteAddress(req.user.user_id, addressId);
      const addresses = await AddressService.getUserAddresses(req.user.user_id);

      const response: ApiResponse = {
        success: true,
        data: { addresses },
        message: 'Address removed successfully'
      };
      return res.json(response);
    } catch (error: any) {
      const status = error?.message === 'Address not found' ? 404 : 400;
      return res.status(status).json({
        success: false,
        error: error?.message || 'Failed to remove address'
      });
    }
  }

  static async setDefault(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const addressId = parseAddressId(req.params.id);
    if (!addressId) {
      return res.status(400).json({ success: false, error: 'Invalid address id' });
    }

    try {
      await AddressService.setDefaultAddress(req.user.user_id, addressId);
      const addresses = await AddressService.getUserAddresses(req.user.user_id);

      const response: ApiResponse = {
        success: true,
        data: { addresses },
        message: 'Default address updated'
      };
      return res.json(response);
    } catch (error: any) {
      const status = error?.message === 'Address not found' ? 404 : 400;
      return res.status(status).json({
        success: false,
        error: error?.message || 'Failed to update default address'
      });
    }
  }
}
