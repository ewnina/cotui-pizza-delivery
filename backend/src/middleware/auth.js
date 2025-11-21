import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'cotui-secret-key-2024';

console.log('🔑 Middleware cargado - JWT_SECRET:', JWT_SECRET.substring(0, 15) + '...');

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log('❌ No hay Authorization header');
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    console.log('❌ Token vacío');
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  console.log('🔐 Verificando token:', token.substring(0, 30) + '...');
  console.log('🔑 Secret usado:', JWT_SECRET.substring(0, 15) + '...');

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    console.log('✅ Token verificado:', { id: decoded.id, role: decoded.role });
    next();
  } catch (error) {
    console.error('❌ Error verificando token:', error.message);
    return res.status(401).json({ error: 'Token inválido' });
  }
};

export const isAdmin = (req, res, next) => {
  console.log('🔐 Verificando rol admin. Usuario:', req.user);
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requiere rol de administrador',
      role_actual: req.user.role 
    });
  }
  next();
};

export const isPizzeria = (req, res, next) => {
  console.log('🔐 Verificando rol pizzeria. Usuario:', req.user);
  if (req.user.role !== 'pizzeria') {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requiere rol de pizzería',
      role_actual: req.user.role 
    });
  }
  next();
};

export const isDelivery = (req, res, next) => {
  console.log('🔐 Verificando rol delivery. Usuario:', req.user);
  if (req.user.role !== 'delivery') {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requiere rol de delivery',
      role_actual: req.user.role 
    });
  }
  next();
};

export const isCliente = (req, res, next) => {
  console.log('🔐 Verificando rol cliente. Usuario:', req.user);
  if (req.user.role !== 'cliente') {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requiere rol de cliente',
      role_actual: req.user.role 
    });
  }
  next();
};
