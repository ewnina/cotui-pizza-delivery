import db from '../config/database.js';

class Producto {
  static getAll(callback) {
    const sql = 'SELECT * FROM productos WHERE disponible = 1';
    db.all(sql, [], callback);
  }

  static getByPizzeria(pizzeriaId, callback) {
    const sql = 'SELECT * FROM productos WHERE pizzeria_id = ? AND disponible = 1';
    db.all(sql, [pizzeriaId], callback);
  }

  static getById(id, callback) {
    const sql = 'SELECT * FROM productos WHERE id = ?';
    db.get(sql, [id], callback);
  }

  static create(data, callback) {
    const sql = `
      INSERT INTO productos (pizzeria_id, nombre, descripcion, precio, categoria, imagen_url) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.run(sql, [
      data.pizzeria_id, 
      data.nombre, 
      data.descripcion, 
      data.precio, 
      data.categoria, 
      data.imagen_url
    ], function(err) {
      callback(err, this);
    });
  }

  static update(id, data, callback) {
    const sql = `
      UPDATE productos 
      SET nombre = ?, descripcion = ?, precio = ?, categoria = ?, disponible = ?
      WHERE id = ?
    `;
    db.run(sql, [
      data.nombre, 
      data.descripcion, 
      data.precio, 
      data.categoria, 
      data.disponible, 
      id
    ], callback);
  }

  static delete(id, callback) {
    const sql = 'UPDATE productos SET disponible = 0 WHERE id = ?';
    db.run(sql, [id], callback);
  }
}

export default Producto;
