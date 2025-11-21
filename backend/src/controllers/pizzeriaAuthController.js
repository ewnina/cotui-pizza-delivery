import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cotui-secret-key-2024';

export const loginPizzeria = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }

  db.get('SELECT * FROM pizzerias WHERE email = ?', [email], async (err, pizzeria) => {
    if (err) {
      console.error('Error en BD:', err);
      return res.status(500).json({ error: 'Error en el servidor' });
    }

    if (!pizzeria) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    if (!pizzeria.password_hash) {
      return res.status(401).json({ error: 'Pizzería sin acceso configurado' });
    }

    try {
      const validPassword = await bcrypt.compare(password, pizzeria.password_hash);
      
      if (!validPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { 
          id: pizzeria.id, 
          nombre: pizzeria.nombre,
          email: pizzeria.email,
          role: 'pizzeria'
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      console.log('✅ Login pizzeria exitoso - ID:', pizzeria.id);

      delete pizzeria.password_hash;

      res.json({
        message: 'Login exitoso',
        token,
        pizzeria
      });
    } catch (error) {
      console.error('Error en login pizzeria:', error);
      res.status(500).json({ error: 'Error al procesar login' });
    }
  });
};

export const getPizzeriaProfile = (req, res) => {
  const pizzeriaId = req.user.id;

  db.get('SELECT id, nombre, descripcion, telefono, direccion, tiempo_prep FROM pizzerias WHERE id = ?', 
    [pizzeriaId], 
    (err, pizzeria) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener perfil' });
      }
      if (!pizzeria) {
        return res.status(404).json({ error: 'Pizzería no encontrada' });
      }
      res.json(pizzeria);
    }
  );
};

export const updatePizzeriaProfile = (req, res) => {
  const pizzeriaId = req.user.id;
  const { nombre, descripcion, telefono, direccion, tiempo_prep } = req.body;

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
  if (telefono) {
    updates.push('telefono = ?');
    values.push(telefono);
  }
  if (direccion) {
    updates.push('direccion = ?');
    values.push(direccion);
  }
  if (tiempo_prep) {
    updates.push('tiempo_prep = ?');
    values.push(tiempo_prep);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No hay datos para actualizar' });
  }

  values.push(pizzeriaId);

  db.run(
    `UPDATE pizzerias SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar perfil' });
      }
      res.json({ message: 'Perfil actualizado exitosamente' });
    }
  );
};
