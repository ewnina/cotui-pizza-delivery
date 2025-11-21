export const configurePedidoSocket = (io) => {
  console.log('🔌 Configurando WebSocket para pedidos...');

  io.on('connection', (socket) => {
    console.log('✅ Cliente conectado:', socket.id);

    // Cliente se une a una sala específica por rol y pedido
    socket.on('join_room', (data) => {
      const { role, userId, pedidoId } = data;
      
      if (role) {
        socket.join(role);
        console.log(`👤 Usuario ${userId || socket.id} (${role}) unido a sala: ${role}`);
      }
      
      if (userId) {
        socket.join(`${role}_${userId}`);
        console.log(`👤 Usuario unido a sala personal: ${role}_${userId}`);
      }
      
      if (pedidoId) {
        socket.join(`pedido_${pedidoId}`);
        console.log(`📦 Cliente ${socket.id} se unió al pedido ${pedidoId}`);
      }
    });

    // Cliente se une a una sala de pedido específico (legacy)
    socket.on('unirse_pedido', (pedidoId) => {
      socket.join(`pedido_${pedidoId}`);
      console.log(`📦 Cliente ${socket.id} se unió al pedido ${pedidoId}`);
    });

    // Evento cuando se crea un nuevo pedido
    socket.on('nuevo_pedido', (data) => {
      const { pedidoId, pizzeria_id, cliente_id } = data;
      console.log(`🆕 Nuevo pedido #${pedidoId} para pizzería ${pizzeria_id}`);
      
      // Notificar a la pizzería específica
      io.to(`pizzeria_${pizzeria_id}`).emit('nuevo_pedido', data);
      
      // Notificar a todos los deliveries que hay un nuevo pedido potencial
      io.to('delivery').emit('nuevo_pedido_disponible', data);
      
      // Notificar al cliente específico
      io.to(`cliente_${cliente_id}`).emit('pedido_creado', data);
    });

    // Evento cuando el delivery toma un pedido
    socket.on('delivery_tomo_pedido', (data) => {
      const { pedidoId, deliveryId, deliveryNombre, cliente_id } = data;
      console.log(`🚚 Delivery ${deliveryNombre} tomó pedido #${pedidoId}`);
      
      // Notificar al pedido específico
      io.to(`pedido_${pedidoId}`).emit('delivery_asignado', {
        pedidoId,
        deliveryNombre,
        estado: 'en_camino'
      });
      
      // Notificar al cliente específico
      if (cliente_id) {
        io.to(`cliente_${cliente_id}`).emit('pedido_estado_actualizado', {
          pedidoId,
          estado: 'en_camino',
          mensaje: '¡Tu pedido va en camino!',
          deliveryNombre
        });
      }
      
      // Broadcast general
      io.emit('pedido_estado_actualizado', {
        pedidoId,
        estado: 'en_camino'
      });
    });

    // Evento cuando cambia el estado de un pedido
    socket.on('pedido_estado_actualizado', (data) => {
      const { pedidoId, estado, cliente_id, pizzeria_id } = data;
      console.log(`📦 Estado de pedido #${pedidoId} actualizado a: ${estado}`);
      
      // Notificar a la sala del pedido específico
      io.to(`pedido_${pedidoId}`).emit('pedido_estado_actualizado', data);
      
      // Notificar al cliente específico si está disponible
      if (cliente_id) {
        io.to(`cliente_${cliente_id}`).emit('pedido_estado_actualizado', data);
      }
      
      // Notificar a la pizzería específica si está disponible
      if (pizzeria_id) {
        io.to(`pizzeria_${pizzeria_id}`).emit('pedido_estado_actualizado', data);
      }
      
      // Si el estado es "listo", notificar a todos los deliveries
      if (estado === 'listo') {
        io.to('delivery').emit('nuevo_pedido_disponible', {
          pedidoId,
          pizzeria_id
        });
      }
      
      // Broadcast general
      io.emit('pedido_estado_actualizado', data);
    });

    // Cambiar estado del pedido (legacy)
    socket.on('cambiar_estado_pedido', (data) => {
      const { pedidoId, estado } = data;
      console.log(`📦 Cambio de estado pedido #${pedidoId} a: ${estado}`);
      io.to(`pedido_${pedidoId}`).emit('pedido_estado_actualizado', { pedidoId, estado });
      io.emit('pedido_estado_actualizado', { pedidoId, estado });
    });

    // Delivery comparte su ubicación en tiempo real
    socket.on('actualizar_ubicacion', (data) => {
      const { pedidoId, lat, lng, deliveryId } = data;
      console.log(`📍 Ubicación actualizada para pedido #${pedidoId}`);
      
      // Notificar al pedido específico
      io.to(`pedido_${pedidoId}`).emit('delivery_ubicacion', { 
        pedidoId, 
        lat, 
        lng,
        deliveryId 
      });
    });

    // Pizzería actualiza el estado de preparación
    socket.on('pizzeria_actualiza_estado', (data) => {
      const { pedidoId, estado, pizzeria_id } = data;
      console.log(`🍕 Pizzería ${pizzeria_id} actualiza pedido #${pedidoId} a: ${estado}`);
      
      io.emit('pedido_estado_actualizado', {
        pedidoId,
        estado,
        pizzeria_id
      });
    });

    // Ping/Pong para mantener conexión viva
    socket.on('ping', () => {
      socket.emit('pong');
    });

    socket.on('disconnect', () => {
      console.log('❌ Cliente desconectado:', socket.id);
    });

    socket.on('error', (error) => {
      console.error('❌ Error en socket:', error);
    });
  });

  console.log('✅ WebSocket configurado correctamente');
  
  // Ping periódico para mantener conexiones vivas
  setInterval(() => {
    io.emit('server_ping', { timestamp: Date.now() });
  }, 30000); // Cada 30 segundos
};
