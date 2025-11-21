import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';


import pizzeriaRoutes from './routes/pizzeriaRoutes.js';
import productoRoutes from './routes/productoRoutes.js';
import clienteRoutes from './routes/clienteRoutes.js';
import pedidoRoutes from './routes/pedidoRoutes.js';
import pizzeriaAuthRoutes from './routes/pizzeriaAuthRoutes.js';
import pizzeriaPanelRoutes from './routes/pizzeriaProductoRoutes.js';
import deliveryAuthRoutes from './routes/deliveryAuthRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { configurePedidoSocket } from './sockets/pedidoSocket.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'API Cotuí Fast Food Delivery',
    version: '1.0.0',
    endpoints: {
      pizzerias: '/api/pizzerias',
      productos: '/api/productos',
      clientes: '/api/clientes',
      pedidos: '/api/pedidos',
      pizzeriaAuth: '/api/pizzeria-auth',
      pizzeriaPanel: '/api/pizzeria-panel',
      deliveryAuth: '/api/delivery-auth'
    }
  });
});

app.use('/api/pizzerias', pizzeriaRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/pizzeria-auth', pizzeriaAuthRoutes);
app.use('/api/pizzeria-panel', pizzeriaPanelRoutes);
app.use('/api/delivery-auth', deliveryAuthRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor', details: err.message });
});

configurePedidoSocket(io);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🍕 Cotuí Fast Food Delivery API   ║
║   Servidor corriendo en puerto ${PORT}  ║
║   http://localhost:${PORT}              ║
╚═══════════════════════════════════════╝
  `);
});

export default app;
