import express from 'express';
import * as adminController from '../controllers/adminController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Login (público)
router.post('/login', adminController.loginAdmin);

// Todas las demás rutas requieren autenticación de admin
router.use(verifyToken, isAdmin);

// Estadísticas
router.get('/stats', adminController.getStats);

// Pizzerías
router.get('/pizzerias', adminController.getPizzerias);
router.post('/pizzerias', adminController.createPizzeria);
router.put('/pizzerias/:id', adminController.updatePizzeria);
router.delete('/pizzerias/:id', adminController.deletePizzeria);
router.patch('/pizzerias/:id/toggle', adminController.togglePizzeriaStatus);

// Clientes
router.get('/clientes', adminController.getClientes);
router.delete('/clientes/:id', adminController.deleteCliente);

// Productos
router.get('/productos', adminController.getProductos);
router.put('/productos/:id', adminController.updateProducto);
router.delete('/productos/:id', adminController.deleteProducto);
router.patch('/productos/:id/toggle', adminController.toggleProductoStatus);

// Pedidos
router.get('/pedidos', adminController.getPedidos);
router.patch('/pedidos/:id/estado', adminController.updatePedidoEstado);
router.delete('/pedidos/:id', adminController.deletePedido);

export default router;
