import Pizzeria from '../models/Pizzeria.js';

export const getPizzerias = (req, res) => {
  Pizzeria.getAll((err, pizzerias) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pizzerías', details: err.message });
    }
    res.json(pizzerias);
  });
};

export const getPizzeriaById = (req, res) => {
  const { id } = req.params;
  
  Pizzeria.getById(id, (err, pizzeria) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pizzería', details: err.message });
    }
    if (!pizzeria) {
      return res.status(404).json({ error: 'Pizzería no encontrada' });
    }
    res.json(pizzeria);
  });
};

export const createPizzeria = (req, res) => {
  const { nombre, descripcion, telefono, direccion, tiempo_prep } = req.body;
  
  if (!nombre || !telefono) {
    return res.status(400).json({ error: 'Nombre y teléfono son requeridos' });
  }

  const data = { nombre, descripcion, telefono, direccion, tiempo_prep: tiempo_prep || 30 };
  
  Pizzeria.create(data, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al crear pizzería', details: err.message });
    }
    res.status(201).json({ message: 'Pizzería creada exitosamente', id: result.lastID });
  });
};

export const updatePizzeria = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, telefono, direccion, tiempo_prep } = req.body;
  
  const data = { nombre, descripcion, telefono, direccion, tiempo_prep };
  
  Pizzeria.update(id, data, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar pizzería', details: err.message });
    }
    res.json({ message: 'Pizzería actualizada exitosamente' });
  });
};

export const deletePizzeria = (req, res) => {
  const { id } = req.params;
  
  Pizzeria.delete(id, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar pizzería', details: err.message });
    }
    res.json({ message: 'Pizzería eliminada exitosamente' });
  });
};
