import express from 'express';
import * as clienteController from '../controllers/clienteController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Públicas
router.post('/register', clienteController.registerCliente);
router.post('/login', clienteController.loginCliente);

// Protegidas
router.get('/:id', verifyToken, clienteController.getClienteById);

export default router;
