# 🍕 Cotuí Pizza Delivery

Sistema de delivery de pizzas para Cotuí, República Dominicana.

## 🚀 Características

- **Panel de Cliente**: Ordenar pizzas, tracking en tiempo real
- **Panel de Pizzería**: Gestión de pedidos y productos
- **Panel de Delivery**: Gestión de entregas
- **Panel de Admin**: Administración completa del sistema

## 🛠️ Tecnologías

### Backend
- Node.js + Express
- SQLite3
- Socket.io (tiempo real)
- JWT (autenticación)
- bcrypt (encriptación)

### Frontend
- React 18 + Vite
- Tailwind CSS
- Zustand (estado)
- Axios
- Socket.io-client

## 📦 Instalación

### Requisitos
- Node.js 18+
- npm o yarn

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🌐 URLs del Sistema

- **Clientes**: https://tu-dominio.com
- **Pizzerías**: https://tu-dominio.com/panel-pizzeria/login
- **Delivery**: https://tu-dominio.com/delivery
- **Admin**: https://tu-dominio.com/admin/login

## 📱 Credenciales de Prueba

### Admin
- Usuario: `admin`
- Contraseña: `admin2024`

### Pizzería
- Email: `donjuan@cotui.com`
- Contraseña: `pizza123`

### Delivery
- Teléfono: `8091111111`
- Contraseña: `delivery123`

### Cliente
- Teléfono: `8099999999`
- Contraseña: `admin123`

## 📊 Base de Datos

El sistema usa SQLite con las siguientes tablas:
- `pizzerias` - Restaurantes
- `productos` - Menú de productos
- `clientes` - Usuarios clientes
- `direcciones` - Direcciones de entrega
- `deliveries` - Personal de entrega
- `pedidos` - Pedidos realizados
- `pedido_items` - Detalles de pedidos

## 🔧 Scripts Útiles
```bash
# Ver estructura de BD
~/revisar-bd.sh

# Test de pedidos
~/test-pedido-final.sh

# Verificar sistema
~/verify-complete-system.sh
```

## 📄 Licencia

MIT License

## 👨‍💻 Autor

Desarrollado para Cotuí, República Dominicana 🇩🇴
