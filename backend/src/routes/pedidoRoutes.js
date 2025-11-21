import express from 'express';
import * as pedidoController from '../controllers/pedidoController.js';
import { verifyToken, isDelivery } from '../middleware/auth.js';

const router = express.Router();

// ⚠️ IMPORTANTE: Rutas específicas PRIMERO, antes de las rutas con parámetros

// Rutas de DELIVERY (PRIMERO)
router.get('/delivery/pendientes', verifyToken, isDelivery, pedidoController.getPedidosPendientes);

// Rutas de DIRECCIONES (SEGUNDO)
router.post('/direcciones', verifyToken, pedidoController.addDireccion);
router.get('/direcciones/cliente/:clienteId', verifyToken, pedidoController.getDireccionesByCliente);

// Rutas de CLIENTE (TERCERO)
router.get('/cliente/:clienteId', verifyToken, pedidoController.getPedidosByCliente);

// Rutas de PIZZERÍA (CUARTO)
router.get('/pizzeria/:pizzeriaId', verifyToken, pedidoController.getPedidosByPizzeria);

// Rutas GENERALES (AL FINAL)
router.post('/', verifyToken, pedidoController.createPedido);
router.patch('/:id/estado', verifyToken, pedidoController.updateEstadoPedido);
router.get('/:id', verifyToken, pedidoController.getPedidoById);

export default router;
