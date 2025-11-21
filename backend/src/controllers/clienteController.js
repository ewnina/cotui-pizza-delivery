import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cotui-secret-key-2024';

export const registerCliente = async (req, res) => {
  const { nombre, telefono, password, email } = req.body;

  if (!nombre || !telefono || !password) {
    return res.status(400).json({ error: 'Nombre, teléfono y contraseña son requeridos' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO clientes (nombre, telefono, password_hash, email) VALUES (?, ?, ?, ?)';

    db.run(sql, [nombre, telefono, passwordHash, email], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'El teléfono ya está registrado' });
        }
        return res.status(500).json({ error: 'Error al registrar cliente' });
      }

      res.status(201).json({ 
        message: 'Cliente registrado exitosamente', 
        cliente_id: this.lastID 
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar registro' });
  }
};

export const loginCliente = async (req, res) => {
  const { telefono, password } = req.body;

  if (!telefono || !password) {
    return res.status(400).json({ error: 'Teléfono y contraseña son requeridos' });
  }

  db.get('SELECT * FROM clientes WHERE telefono = ?', [telefono], async (err, cliente) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor' });
    }

    if (!cliente) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    try {
      const validPassword = await bcrypt.compare(password, cliente.password_hash);

      if (!validPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { 
          id: cliente.id, 
          nombre: cliente.nombre,
          telefono: cliente.telefono,
          role: 'cliente'
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      delete cliente.password_hash;

      res.json({
        message: 'Login exitoso',
        token,
        cliente
      });
    } catch (error) {
      res.status(500).json({ error: 'Error al procesar login' });
    }
  });
};

export const getClientes = (req, res) => {
  const sql = 'SELECT id, nombre, telefono, email, created_at FROM clientes ORDER BY created_at DESC';
  
  db.all(sql, [], (err, clientes) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener clientes' });
    }
    res.json(clientes);
  });
};

export const getClienteById = (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT id, nombre, telefono, email, created_at FROM clientes WHERE id = ?', [id], (err, cliente) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener cliente' });
    }
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(cliente);
  });
};
