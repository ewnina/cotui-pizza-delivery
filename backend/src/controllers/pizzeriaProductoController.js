import Producto from '../models/Producto.js';
import Pedido from '../models/Pedido.js';

export const getMisProductos = (req, res) => {
  const pizzeriaId = req.user.id;
  
  Producto.getByPizzeria(pizzeriaId, (err, productos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener productos', details: err.message });
    }
    res.json(productos);
  });
};

export const createMiProducto = (req, res) => {
  const pizzeriaId = req.user.id;
  const { nombre, descripcion, precio, categoria, imagen_url } = req.body;

  if (!nombre || !precio) {
    return res.status(400).json({ error: 'Nombre y precio son requeridos' });
  }

  const data = {
    pizzeria_id: pizzeriaId,
    nombre,
    descripcion,
    precio,
    categoria: categoria || 'pizza',
    imagen_url
  };

  Producto.create(data, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al crear producto', details: err.message });
    }
    res.status(201).json({ 
      message: 'Producto creado exitosamente', 
      id: result.lastID 
    });
  });
};

export const updateMiProducto = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, categoria, disponible } = req.body;

  const data = {
    nombre,
    descripcion,
    precio,
    categoria,
    disponible: disponible !== undefined ? disponible : 1
  };

  Producto.update(id, data, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar producto', details: err.message });
    }
    res.json({ message: 'Producto actualizado exitosamente' });
  });
};

export const deleteMiProducto = (req, res) => {
  const { id } = req.params;

  Producto.delete(id, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar producto', details: err.message });
    }
    res.json({ message: 'Producto eliminado exitosamente' });
  });
};

// NUEVO: Obtener pedidos de MI pizzería
export const getMisPedidos = (req, res) => {
  const pizzeriaId = req.user.id;
  
  Pedido.getByPizzeria(pizzeriaId, (err, pedidos) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pedidos', details: err.message });
    }
    res.json(pedidos);
  });
};
