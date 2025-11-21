import db from '../config/database.js';

class Pedido {
  static create(data, callback) {
    const { cliente_id, pizzeria_id, direccion_id, subtotal, costo_delivery, total, notas } = data;
    
    // Primero verificar que existan los registros relacionados
    const verificarQuery = `
      SELECT 
        (SELECT COUNT(*) FROM clientes WHERE id = ?) as cliente_existe,
        (SELECT COUNT(*) FROM pizzerias WHERE id = ?) as pizzeria_existe,
        (SELECT COUNT(*) FROM direcciones WHERE id = ?) as direccion_existe
    `;
    
    db.get(verificarQuery, [cliente_id, pizzeria_id, direccion_id], (err, verificacion) => {
      if (err) {
        console.error('Error verificando datos:', err);
        return callback(err);
      }
      
      if (verificacion.cliente_existe === 0) {
        return callback(new Error(`Cliente con ID ${cliente_id} no existe`));
      }
      if (verificacion.pizzeria_existe === 0) {
        return callback(new Error(`Pizzería con ID ${pizzeria_id} no existe`));
      }
      if (verificacion.direccion_existe === 0) {
        return callback(new Error(`Dirección con ID ${direccion_id} no existe`));
      }
      
      // Si todo está bien, crear el pedido
      const sql = `
        INSERT INTO pedidos (cliente_id, pizzeria_id, direccion_id, subtotal, costo_delivery, total, notas, estado)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'nuevo')
      `;
      
      db.run(sql, [cliente_id, pizzeria_id, direccion_id, subtotal, costo_delivery, total, notas], function(err) {
        if (err) {
          console.error('Error creando pedido:', err);
        } else {
          console.log(`✅ Pedido creado con ID: ${this.lastID}`);
        }
        callback(err, this);
      });
    });
  }

  static addItems(pedidoId, items, callback) {
    const sql = `
      INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `;

    const stmt = db.prepare(sql);
    let errors = [];

    items.forEach((item, index) => {
      stmt.run(
        [pedidoId, item.producto_id, item.cantidad, item.precio_unitario, item.subtotal],
        (err) => {
          if (err) {
            console.error(`Error agregando item ${index + 1}:`, err);
            errors.push(err);
          }
        }
      );
    });

    stmt.finalize((err) => {
      if (err || errors.length > 0) {
        callback(err || errors[0]);
      } else {
        console.log(`✅ ${items.length} items agregados al pedido ${pedidoId}`);
        callback(null);
      }
    });
  }

  static getById(id, callback) {
    const sql = `
      SELECT p.*, 
             c.nombre as cliente_nombre, c.telefono as cliente_telefono,
             piz.nombre as pizzeria_nombre, piz.telefono as pizzeria_telefono,
             d.calle, d.sector, d.referencia,
             del.nombre as delivery_nombre, del.telefono as delivery_telefono
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      JOIN pizzerias piz ON p.pizzeria_id = piz.id
      JOIN direcciones d ON p.direccion_id = d.id
      LEFT JOIN deliveries del ON p.delivery_id = del.id
      WHERE p.id = ?
    `;

    db.get(sql, [id], (err, pedido) => {
      if (err) return callback(err);
      if (!pedido) return callback(null, null);

      // Obtener items del pedido
      const itemsSql = `
        SELECT pi.*, prod.nombre as producto_nombre
        FROM pedido_items pi
        JOIN productos prod ON pi.producto_id = prod.id
        WHERE pi.pedido_id = ?
      `;

      db.all(itemsSql, [id], (err, items) => {
        if (err) return callback(err);
        pedido.items = items;
        callback(null, pedido);
      });
    });
  }

  static getByCliente(clienteId, callback) {
    const sql = `
      SELECT p.*, 
             piz.nombre as pizzeria_nombre,
             d.calle, d.sector
      FROM pedidos p
      JOIN pizzerias piz ON p.pizzeria_id = piz.id
      JOIN direcciones d ON p.direccion_id = d.id
      WHERE p.cliente_id = ?
      ORDER BY p.created_at DESC
    `;

    db.all(sql, [clienteId], callback);
  }

  static getByPizzeria(pizzeriaId, callback) {
    const sql = `
      SELECT p.*, 
             c.nombre as cliente_nombre, c.telefono as cliente_telefono,
             d.calle, d.sector, d.referencia
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      JOIN direcciones d ON p.direccion_id = d.id
      WHERE p.pizzeria_id = ?
      ORDER BY p.created_at DESC
    `;

    db.all(sql, [pizzeriaId], callback);
  }

  static getPendientes(callback) {
    const sql = `
      SELECT p.*, 
             c.nombre as cliente_nombre, c.telefono as cliente_telefono,
             piz.nombre as pizzeria_nombre, piz.telefono as pizzeria_telefono,
             d.calle, d.sector, d.referencia
      FROM pedidos p
      JOIN clientes c ON p.cliente_id = c.id
      JOIN pizzerias piz ON p.pizzeria_id = piz.id
      JOIN direcciones d ON p.direccion_id = d.id
      WHERE p.estado IN ('listo', 'en_camino')
      ORDER BY p.created_at ASC
    `;

    db.all(sql, [], (err, pedidos) => {
      if (err) return callback(err);

      // Obtener items para cada pedido
      if (pedidos.length === 0) return callback(null, []);

      let completed = 0;
      pedidos.forEach((pedido) => {
        const itemsSql = `
          SELECT pi.*, prod.nombre as producto_nombre
          FROM pedido_items pi
          JOIN productos prod ON pi.producto_id = prod.id
          WHERE pi.pedido_id = ?
        `;

        db.all(itemsSql, [pedido.id], (err, items) => {
          if (!err) {
            pedido.items = items;
          }
          completed++;
          if (completed === pedidos.length) {
            callback(null, pedidos);
          }
        });
      });
    });
  }

  static updateEstado(id, estado, callback) {
    const sql = `
      UPDATE pedidos 
      SET estado = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `;

    db.run(sql, [estado, id], function(err) {
      if (err) {
        console.error('Error actualizando estado:', err);
      } else {
        console.log(`✅ Pedido ${id} actualizado a estado: ${estado}`);
      }
      callback(err);
    });
  }

  static asignarDelivery(pedidoId, deliveryId, callback) {
    const sql = `
      UPDATE pedidos 
      SET delivery_id = ?, estado = 'en_camino', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `;

    db.run(sql, [deliveryId, pedidoId], callback);
  }
}

export default Pedido;
