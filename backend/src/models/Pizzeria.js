import db from '../config/database.js';

class Pizzeria {
  static getAll(callback) {
    const sql = 'SELECT * FROM pizzerias WHERE activo = 1 ORDER BY rating DESC';
    db.all(sql, [], callback);
  }

  static getById(id, callback) {
    const sql = 'SELECT * FROM pizzerias WHERE id = ?';
    db.get(sql, [id], callback);
  }

  static create(data, callback) {
    const sql = `
      INSERT INTO pizzerias (nombre, descripcion, telefono, direccion, tiempo_prep) 
      VALUES (?, ?, ?, ?, ?)
    `;
    db.run(sql, [data.nombre, data.descripcion, data.telefono, data.direccion, data.tiempo_prep], function(err) {
      callback(err, this);
    });
  }

  static update(id, data, callback) {
    const sql = `
      UPDATE pizzerias 
      SET nombre = ?, descripcion = ?, telefono = ?, direccion = ?, tiempo_prep = ?
      WHERE id = ?
    `;
    db.run(sql, [data.nombre, data.descripcion, data.telefono, data.direccion, data.tiempo_prep, id], callback);
  }

  static delete(id, callback) {
    const sql = 'UPDATE pizzerias SET activo = 0 WHERE id = ?';
    db.run(sql, [id], callback);
  }
}

export default Pizzeria;
