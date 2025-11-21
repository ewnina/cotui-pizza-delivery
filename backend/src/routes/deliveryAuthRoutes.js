import express from 'express';
import * as deliveryAuthController from '../controllers/deliveryAuthController.js';
import { verifyToken, isDelivery } from '../middleware/auth.js';

const router = express.Router();

// Públicas
router.post('/login', deliveryAuthController.loginDelivery);

// Protegidas
router.get('/profile', verifyToken, isDelivery, deliveryAuthController.getDeliveryProfile);
router.put('/profile', verifyToken, isDelivery, deliveryAuthController.updateDeliveryProfile);

export default router;
