import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cotui-secret-key-2024';

// ============================================
// AUTENTICACIÓN
// ============================================

export const loginAdmin = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  const ADMIN_USERNAME = 'admin';
  const ADMIN_PASSWORD_HASH = await bcrypt.hash('admin2024', 10);

  if (username !== ADMIN_USERNAME) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  try {
    const validPassword = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { 
        username: ADMIN_USERNAME,
        role: 'admin'
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login exitoso',
      token,
      admin: { username: ADMIN_USERNAME }
    });
  } catch (error) {
    console.error('Error en login admin:', error);
    res.status(500).json({ error: 'Error al procesar login' });
  }
};

// ============================================
// PIZZERÍAS
// ============================================

export const getPizzerias = (req, res) => {
  const sql = `
    SELECT id, nombre, email, telefono, direccion, descripcion, tiempo_prep, activo, created_at
    FROM pizzerias
    ORDER BY created_at DESC
  `;
  
  db.all(sql, [], (err, pizzerias) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pizzerías' });
    }
    res.json(pizzerias);
  });
};

export const createPizzeria = async (req, res) => {
  const { nombre, email, password, telefono, direccion, descripcion, tiempo_prep } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO pizzerias (nombre, email, password_hash, telefono, direccion, descripcion, tiempo_prep, activo)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `;

    db.run(sql, [nombre, email, passwordHash, telefono, direccion, descripcion, tiempo_prep || 30], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'El email ya está registrado' });
        }
        return res.status(500).json({ error: 'Error al crear pizzería' });
      }

      res.status(201).json({ 
        message: 'Pizzería creada exitosamente', 
        pizzeria_id: this.lastID 
      });
    });
  } catch (error) {
    console.error('Error al crear pizzería:', error);
    res.status(500).json({ error: 'Error al procesar registro' });
  }
};

export const updatePizzeria = (req, res) => {
  const { id } = req.params;
  const { nombre, telefono, direccion, descripcion, tiempo_prep } = req.body;

  const updates = [];
  const values = [];

  if (nombre) {
    updates.push('nombre = ?');
    values.push(nombre);
  }
  if (telefono !== undefined) {
    updates.push('telefono = ?');
    values.push(telefono);
  }
  if (direccion !== undefined) {
    updates.push('direccion = ?');
    values.push(direccion);
  }
  if (descripcion !== undefined) {
    updates.push('descripcion = ?');
    values.push(descripcion);
  }
  if (tiempo_prep) {
    updates.push('tiempo_prep = ?');
    values.push(tiempo_prep);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No hay datos para actualizar' });
  }

  values.push(id);

  db.run(
    `UPDATE pizzerias SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar pizzería' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Pizzería no encontrada' });
      }
      res.json({ message: 'Pizzería actualizada exitosamente' });
    }
  );
};

export const deletePizzeria = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM pizzerias WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar pizzería' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Pizzería no encontrada' });
    }
    res.json({ message: 'Pizzería eliminada exitosamente' });
  });
};

export const togglePizzeriaStatus = (req, res) => {
  const { id } = req.params;

  db.get('SELECT activo FROM pizzerias WHERE id = ?', [id], (err, pizzeria) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pizzería' });
    }
    if (!pizzeria) {
      return res.status(404).json({ error: 'Pizzería no encontrada' });
    }

    const nuevoEstado = pizzeria.activo === 1 ? 0 : 1;

    db.run('UPDATE pizzerias SET activo = ? WHERE id = ?', [nuevoEstado, id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar estado' });
      }
      res.json({ 
        message: 'Estado actualizado exitosamente',
        activo: nuevoEstado
      });
    });
  });
};

// ============================================
// CLIENTES
// ============================================

export const getClientes = (req, res) => {
  const sql = `
    SELECT id, nombre, telefono, email, created_at
    FROM clientes
    ORDER BY created_at DESC
  `;
  
  db.all(sql, [], (err, clientes) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener clientes' });
    }
    res.json(clientes);
  });
};

export const deleteCliente = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM clientes WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar cliente' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente eliminado exitosamente' });
  });
};

// ============================================
// PRODUCTOS
// ============================================

export const getProductos = (req, res) => {
  const sql = `
    SELECT p.*, piz.nombre as pizzeria_nombre
    FROM productos p
    JOIN pizzerias piz ON p.pizzeria_id = piz.id
    ORDER BY p.created_at DESC
  `;
  
  db.all(sql, [], (err, productos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener productos' });
    }
    res.json(productos);
  });
};

export const updateProducto = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, categoria, disponible } = req.body;

  const updates = [];
  const values = [];

  if (nombre) {
    updates.push('nombre = ?');
    values.push(nombre);
  }
  if (descripcion !== undefined) {
    updates.push('descripcion = ?');
    values.push(descripcion);
  }
  if (precio) {
    updates.push('precio = ?');
    values.push(precio);
  }
  if (categoria) {
    updates.push('categoria = ?');
    values.push(categoria);
  }
  if (disponible !== undefined) {
    updates.push('disponible = ?');
    values.push(disponible ? 1 : 0);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No hay datos para actualizar' });
  }

  values.push(id);

  db.run(
    `UPDATE productos SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar producto' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Producto no encontrado' });
      }
      res.json({ message: 'Producto actualizado exitosamente' });
    }
  );
};

export const deleteProducto = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM productos WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar producto' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado exitosamente' });
  });
};

export const toggleProductoStatus = (req, res) => {
  const { id } = req.params;

  db.get('SELECT disponible FROM productos WHERE id = ?', [id], (err, producto) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener producto' });
    }
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const nuevoEstado = producto.disponible === 1 ? 0 : 1;

    db.run('UPDATE productos SET disponible = ? WHERE id = ?', [nuevoEstado, id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar estado' });
      }
      res.json({ 
        message: 'Estado actualizado exitosamente',
        disponible: nuevoEstado
      });
    });
  });
};

// ============================================
// PEDIDOS
// ============================================

export const getPedidos = (req, res) => {
  const sql = `
    SELECT p.*, 
           c.nombre as cliente_nombre, c.telefono as cliente_telefono,
           piz.nombre as pizzeria_nombre
    FROM pedidos p
    JOIN clientes c ON p.cliente_id = c.id
    JOIN pizzerias piz ON p.pizzeria_id = piz.id
    ORDER BY p.created_at DESC
    LIMIT 100
  `;
  
  db.all(sql, [], (err, pedidos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pedidos' });
    }
    res.json(pedidos);
  });
};

export const updatePedidoEstado = (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  const estadosValidos = ['nuevo', 'preparando', 'listo', 'en_camino', 'entregado', 'cancelado'];
  
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  db.run('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar estado' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    res.json({ message: 'Estado actualizado exitosamente' });
  });
};

export const deletePedido = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM pedidos WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar pedido' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    res.json({ message: 'Pedido eliminado exitosamente' });
  });
};

// ============================================
// ESTADÍSTICAS
// ============================================

export const getStats = (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total, SUM(activo) as activas FROM pizzerias', [], (err, pizzeriasData) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
    stats.pizzerias = pizzeriasData;

    db.get('SELECT COUNT(*) as total FROM productos WHERE disponible = 1', [], (err, productosData) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener estadísticas' });
      }
      stats.productos = productosData;

      db.get(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN estado IN ('nuevo', 'preparando', 'listo', 'en_camino') THEN 1 ELSE 0 END) as activos,
          SUM(CASE WHEN estado = 'entregado' THEN 1 ELSE 0 END) as entregados
        FROM pedidos
      `, [], (err, pedidosData) => {
        if (err) {
          return res.status(500).json({ error: 'Error al obtener estadísticas' });
        }
        stats.pedidos = pedidosData;

        db.get('SELECT COUNT(*) as total FROM clientes', [], (err, clientesData) => {
          if (err) {
            return res.status(500).json({ error: 'Error al obtener estadísticas' });
          }
          stats.clientes = clientesData;

          db.get('SELECT COUNT(*) as total FROM deliveries WHERE activo = 1', [], (err, deliveriesData) => {
            if (err) {
              return res.status(500).json({ error: 'Error al obtener estadísticas' });
            }
            stats.deliveries = deliveriesData;

            // Ventas totales
            db.get('SELECT SUM(total) as ventas_totales FROM pedidos WHERE estado = "entregado"', [], (err, ventasData) => {
              if (err) {
                return res.status(500).json({ error: 'Error al obtener estadísticas' });
              }
              stats.ventas = ventasData;

              res.json(stats);
            });
          });
        });
      });
    });
  });
};
