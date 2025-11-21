import express from 'express';
import * as productoController from '../controllers/productoController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Públicas
router.get('/', productoController.getProductos);
router.get('/:id', productoController.getProductoById);

// Protegidas (requieren admin)
router.post('/', verifyToken, isAdmin, productoController.createProducto);
router.put('/:id', verifyToken, isAdmin, productoController.updateProducto);
router.delete('/:id', verifyToken, isAdmin, productoController.deleteProducto);

export default router;
