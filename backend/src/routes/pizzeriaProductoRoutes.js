import express from 'express';
import * as pizzeriaProductoController from '../controllers/pizzeriaProductoController.js';
import { verifyToken, isPizzeria } from '../middleware/auth.js';

const router = express.Router();

// TODAS las rutas requieren autenticación de pizzería
router.use(verifyToken, isPizzeria);

// Productos
router.get('/productos', pizzeriaProductoController.getMisProductos);
router.post('/productos', pizzeriaProductoController.createMiProducto);
router.put('/productos/:id', pizzeriaProductoController.updateMiProducto);
router.delete('/productos/:id', pizzeriaProductoController.deleteMiProducto);

// Pedidos
router.get('/pedidos', pizzeriaProductoController.getMisPedidos);

export default router;
