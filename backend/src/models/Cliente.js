import db from '../config/database.js';
import bcrypt from 'bcrypt';

class Cliente {
  static getByTelefono(telefono, callback) {
    const sql = 'SELECT * FROM clientes WHERE telefono = ?';
    db.get(sql, [telefono], callback);
  }

  static getById(id, callback) {
    const sql = 'SELECT * FROM clientes WHERE id = ?';
    db.get(sql, [id], callback);
  }

  static async create(data, callback) {
    try {
      const passwordHash = data.password ? await bcrypt.hash(data.password, 10) : null;
      const sql = `
        INSERT INTO clientes (nombre, telefono, email, password_hash) 
        VALUES (?, ?, ?, ?)
      `;
      db.run(sql, [data.nombre, data.telefono, data.email, passwordHash], function(err) {
        callback(err, this);
      });
    } catch (error) {
      callback(error);
    }
  }

  static async validatePassword(telefono, password, callback) {
    this.getByTelefono(telefono, async (err, cliente) => {
      if (err || !cliente) {
        return callback(err, false);
      }
      
      if (!cliente.password_hash) {
        return callback(null, false);
      }

      try {
        const isValid = await bcrypt.compare(password, cliente.password_hash);
        callback(null, isValid ? cliente : false);
      } catch (error) {
        callback(error, false);
      }
    });
  }
}

export default Cliente;
