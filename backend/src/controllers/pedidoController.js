import Pedido from '../models/Pedido.js';
import { debugPedidos as debug } from '../utils/debug.js';

export const createPedido = (req, res) => {
  try {
    const { pizzeria_id, direccion_id, items, subtotal, costo_delivery, total, notas } = req.body;
    const cliente_id = req.user.id;

    debug('Creando pedido para cliente: %d', cliente_id);
    debug('Datos recibidos: %O', { pizzeria_id, direccion_id, items_count: items?.length });

    if (!pizzeria_id || !direccion_id || !items || items.length === 0) {
      debug('Error: Datos incompletos');
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    const pedidoData = {
      cliente_id,
      pizzeria_id,
      direccion_id,
      subtotal: subtotal || 0,
      costo_delivery: costo_delivery || 75,
      total: total || 0,
      notas: notas || null
    };

    debug('Guardando pedido: %O', pedidoData);

    Pedido.create(pedidoData, (err, result) => {
      if (err) {
        debug('Error al crear pedido: %s', err.message);
        return res.status(500).json({ error: 'Error al crear pedido', details: err.message });
      }

      const pedidoId = result.lastID;
      debug('Pedido creado con ID: %d', pedidoId);

      const itemsConPedidoId = items.map(item => ({
        ...item,
        pedido_id: pedidoId,
        subtotal: item.subtotal || (item.precio_unitario * item.cantidad)
      }));

      debug('Agregando %d items al pedido', itemsConPedidoId.length);

      Pedido.addItems(pedidoId, itemsConPedidoId, (err) => {
        if (err) {
          debug('Error al agregar items: %s', err.message);
          return res.status(500).json({ error: 'Error al agregar items', details: err.message });
        }

        debug('Items agregados exitosamente');

        if (req.io) {
          debug('Emitiendo evento nuevo_pedido via Socket.io');
          req.io.emit('nuevo_pedido', { pedidoId, pizzeria_id, estado: 'nuevo' });
        }

        res.status(201).json({ message: 'Pedido creado exitosamente', pedido_id: pedidoId });
      });
    });
  } catch (error) {
    debug('Error inesperado: %s', error.message);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

export const getPedidoById = (req, res) => {
  const { id } = req.params;
  debug('Obteniendo pedido: %d', id);

  Pedido.getById(id, (err, pedido) => {
    if (err) {
      debug('Error: %s', err.message);
      return res.status(500).json({ error: 'Error al obtener pedido' });
    }
    if (!pedido) {
      debug('Pedido no encontrado: %d', id);
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    debug('Pedido encontrado: %O', pedido);
    res.json(pedido);
  });
};

export const getPedidosByCliente = (req, res) => {
  const { clienteId } = req.params;
  debug('Obteniendo pedidos del cliente: %d', clienteId);

  Pedido.getByCliente(clienteId, (err, pedidos) => {
    if (err) {
      debug('Error: %s', err.message);
      return res.status(500).json({ error: 'Error al obtener pedidos' });
    }
    debug('Pedidos encontrados: %d', pedidos.length);
    res.json(pedidos);
  });
};

export const getPedidosByPizzeria = (req, res) => {
  const { pizzeriaId } = req.params;
  debug('Obteniendo pedidos de pizzería: %d', pizzeriaId);

  Pedido.getByPizzeria(pizzeriaId, (err, pedidos) => {
    if (err) return res.status(500).json({ error: 'Error al obtener pedidos' });
    res.json(pedidos);
  });
};

export const getPedidosPendientes = (req, res) => {
  debug('Obteniendo pedidos pendientes para delivery');
  
  Pedido.getPendientes((err, pedidos) => {
    if (err) {
      debug('Error: %s', err.message);
      return res.status(500).json({ error: 'Error al obtener pedidos' });
    }
    debug('Pedidos pendientes: %d', pedidos.length);
    res.json(pedidos);
  });
};

export const updateEstadoPedido = (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  debug('Actualizando estado del pedido %d a: %s', id, estado);

  const estadosValidos = ['nuevo', 'preparando', 'listo', 'en_camino', 'entregado', 'cancelado'];
  
  if (!estadosValidos.includes(estado)) {
    debug('Estado inválido: %s', estado);
    return res.status(400).json({ error: 'Estado inválido' });
  }

  Pedido.updateEstado(id, estado, (err) => {
    if (err) {
      debug('Error al actualizar estado: %s', err.message);
      return res.status(500).json({ error: 'Error al actualizar estado' });
    }

    debug('Estado actualizado correctamente');

    if (req.io) {
      req.io.emit('pedido_estado_actualizado', { pedidoId: parseInt(id), estado });
    }

    res.json({ message: 'Estado actualizado exitosamente' });
  });
};

export const addDireccion = (req, res) => {
  const { cliente_id, calle, sector, referencia, lat, lng } = req.body;
  debug('Agregando dirección para cliente: %d', cliente_id);

  if (!cliente_id || !calle) {
    return res.status(400).json({ error: 'Cliente y calle son requeridos' });
  }

  import('../config/database.js').then(({ default: db }) => {
    db.run(
      'INSERT INTO direcciones (cliente_id, calle, sector, referencia, lat, lng) VALUES (?, ?, ?, ?, ?, ?)',
      [cliente_id, calle, sector, referencia, lat, lng],
      function(err) {
        if (err) {
          debug('Error: %s', err.message);
          return res.status(500).json({ error: 'Error al agregar dirección' });
        }
        debug('Dirección agregada con ID: %d', this.lastID);
        res.status(201).json({ message: 'Dirección agregada', direccion_id: this.lastID });
      }
    );
  });
};

export const getDireccionesByCliente = (req, res) => {
  const { clienteId } = req.params;
  debug('Obteniendo direcciones del cliente: %d', clienteId);

  import('../config/database.js').then(({ default: db }) => {
    db.all('SELECT * FROM direcciones WHERE cliente_id = ? ORDER BY created_at DESC', [clienteId], (err, direcciones) => {
      if (err) {
        debug('Error: %s', err.message);
        return res.status(500).json({ error: 'Error al obtener direcciones' });
      }
      debug('Direcciones encontradas: %d', direcciones.length);
      res.json(direcciones);
    });
  });
};
