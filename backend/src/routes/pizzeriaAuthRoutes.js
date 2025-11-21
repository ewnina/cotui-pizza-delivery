import express from 'express';
import * as pizzeriaAuthController from '../controllers/pizzeriaAuthController.js';
import { verifyToken, isPizzeria } from '../middleware/auth.js';

const router = express.Router();

// Login
router.post('/login', pizzeriaAuthController.loginPizzeria);

// Perfil (protegido)
router.get('/profile', verifyToken, isPizzeria, pizzeriaAuthController.getPizzeriaProfile);
router.put('/profile', verifyToken, isPizzeria, pizzeriaAuthController.updatePizzeriaProfile);

export default router;
