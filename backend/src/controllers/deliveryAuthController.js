import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cotui-secret-key-2024';

// Función para normalizar teléfono (quitar guiones y espacios)
const normalizarTelefono = (telefono) => {
  if (!telefono) return telefono;
  return telefono.replace(/[-\s]/g, '');
};

export const loginDelivery = async (req, res) => {
  let { telefono, password } = req.body;

  if (!telefono || !password) {
    return res.status(400).json({ error: 'Teléfono y contraseña son requeridos' });
  }

  // Normalizar teléfono (quitar guiones)
  telefono = normalizarTelefono(telefono);
  console.log('📱 Buscando delivery con teléfono:', telefono);

  db.get('SELECT * FROM deliveries WHERE telefono = ?', [telefono], async (err, delivery) => {
    if (err) {
      console.error('Error en BD:', err);
      return res.status(500).json({ error: 'Error en el servidor' });
    }

    if (!delivery) {
      console.log('❌ Delivery no encontrado con teléfono:', telefono);
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    if (!delivery.password_hash) {
      return res.status(401).json({ error: 'Delivery sin acceso configurado' });
    }

    try {
      const validPassword = await bcrypt.compare(password, delivery.password_hash);
      
      if (!validPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { 
          id: delivery.id, 
          nombre: delivery.nombre,
          telefono: delivery.telefono,
          role: 'delivery'
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      console.log('✅ Login delivery exitoso - ID:', delivery.id);

      delete delivery.password_hash;

      res.json({
        message: 'Login exitoso',
        token,
        delivery
      });
    } catch (error) {
      console.error('Error en login delivery:', error);
      res.status(500).json({ error: 'Error al procesar login' });
    }
  });
};

export const getDeliveryProfile = (req, res) => {
  const deliveryId = req.user.id;

  db.get('SELECT id, nombre, telefono, email, vehiculo, placa, activo FROM deliveries WHERE id = ?', 
    [deliveryId], 
    (err, delivery) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener perfil' });
      }
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery no encontrado' });
      }
      res.json(delivery);
    }
  );
};

export const updateDeliveryProfile = (req, res) => {
  const deliveryId = req.user.id;
  const { nombre, vehiculo, placa } = req.body;

  const updates = [];
  const values = [];

  if (nombre) {
    updates.push('nombre = ?');
    values.push(nombre);
  }
  if (vehiculo) {
    updates.push('vehiculo = ?');
    values.push(vehiculo);
  }
  if (placa) {
    updates.push('placa = ?');
    values.push(placa);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No hay datos para actualizar' });
  }

  values.push(deliveryId);

  db.run(
    `UPDATE deliveries SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar perfil' });
      }
      res.json({ message: 'Perfil actualizado exitosamente' });
    }
  );
};
