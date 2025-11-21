import Producto from '../models/Producto.js';

export const getProductos = (req, res) => {
  Producto.getAll((err, productos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener productos', details: err.message });
    }
    res.json(productos);
  });
};

export const getProductosByPizzeria = (req, res) => {
  const { pizzeriaId } = req.params;
  
  Producto.getByPizzeria(pizzeriaId, (err, productos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener productos', details: err.message });
    }
    res.json(productos);
  });
};

export const getProductoById = (req, res) => {
  const { id } = req.params;
  
  Producto.getById(id, (err, producto) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener producto', details: err.message });
    }
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(producto);
  });
};

export const createProducto = (req, res) => {
  const { pizzeria_id, nombre, descripcion, precio, categoria, imagen_url } = req.body;
  
  if (!pizzeria_id || !nombre || !precio) {
    return res.status(400).json({ error: 'Pizzería, nombre y precio son requeridos' });
  }

  const data = { pizzeria_id, nombre, descripcion, precio, categoria: categoria || 'pizza', imagen_url };
  
  Producto.create(data, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al crear producto', details: err.message });
    }
    res.status(201).json({ message: 'Producto creado exitosamente', id: result.lastID });
  });
};

export const updateProducto = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, categoria, disponible } = req.body;
  
  const data = { nombre, descripcion, precio, categoria, disponible: disponible !== undefined ? disponible : 1 };
  
  Producto.update(id, data, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar producto', details: err.message });
    }
    res.json({ message: 'Producto actualizado exitosamente' });
  });
};

export const deleteProducto = (req, res) => {
  const { id } = req.params;
  
  Producto.delete(id, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar producto', details: err.message });
    }
    res.json({ message: 'Producto eliminado exitosamente' });
  });
};
