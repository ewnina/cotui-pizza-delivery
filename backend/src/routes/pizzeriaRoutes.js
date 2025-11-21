import express from 'express';
import * as pizzeriaController from '../controllers/pizzeriaController.js';
import * as productoController from '../controllers/productoController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Rutas PÚBLICAS de pizzerías
router.get('/', pizzeriaController.getPizzerias);
router.get('/:id', pizzeriaController.getPizzeriaById);

// Ruta PÚBLICA para productos de una pizzería
router.get('/:pizzeriaId/productos', productoController.getProductosByPizzeria);

// Rutas PROTEGIDAS (requieren admin)
router.post('/', verifyToken, isAdmin, pizzeriaController.createPizzeria);
router.put('/:id', verifyToken, isAdmin, pizzeriaController.updatePizzeria);
router.delete('/:id', verifyToken, isAdmin, pizzeriaController.deletePizzeria);

export default router;
