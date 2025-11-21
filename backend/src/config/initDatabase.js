import db from './database.js';

const initDatabase = () => {
  console.log('🔧 Inicializando base de datos...');

  // Tabla: pizzerias
  db.run(`
    CREATE TABLE IF NOT EXISTS pizzerias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      telefono TEXT,
      direccion TEXT,
      tiempo_prep INTEGER DEFAULT 30,
      rating REAL DEFAULT 0,
      activo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creando tabla pizzerias:', err);
    else console.log('✅ Tabla pizzerias creada');
  });

  // Tabla: productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pizzeria_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL,
      categoria TEXT DEFAULT 'pizza',
      imagen_url TEXT,
      disponible INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pizzeria_id) REFERENCES pizzerias(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creando tabla productos:', err);
    else console.log('✅ Tabla productos creada');
  });

  // Tabla: clientes
  db.run(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      telefono TEXT UNIQUE NOT NULL,
      email TEXT,
      password_hash TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creando tabla clientes:', err);
    else console.log('✅ Tabla clientes creada');
  });

  // Tabla: direcciones
  db.run(`
    CREATE TABLE IF NOT EXISTS direcciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      calle TEXT NOT NULL,
      numero TEXT,
      sector TEXT,
      referencia TEXT,
      lat REAL,
      lng REAL,
      principal INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creando tabla direcciones:', err);
    else console.log('✅ Tabla direcciones creada');
  });

  // Tabla: pedidos
  db.run(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      pizzeria_id INTEGER NOT NULL,
      direccion_id INTEGER NOT NULL,
      estado TEXT DEFAULT 'nuevo',
      subtotal REAL NOT NULL,
      costo_delivery REAL DEFAULT 75,
      total REAL NOT NULL,
      notas TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (pizzeria_id) REFERENCES pizzerias(id),
      FOREIGN KEY (direccion_id) REFERENCES direcciones(id)
    )
  `, (err) => {
    if (err) console.error('Error creando tabla pedidos:', err);
    else console.log('✅ Tabla pedidos creada');
  });

  // Tabla: pedido_items
  db.run(`
    CREATE TABLE IF NOT EXISTS pedido_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER NOT NULL DEFAULT 1,
      precio_unitario REAL NOT NULL,
      subtotal REAL NOT NULL,
      notas TEXT,
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    )
  `, (err) => {
    if (err) console.error('Error creando tabla pedido_items:', err);
    else console.log('✅ Tabla pedido_items creada');
  });

  // Tabla: usuarios (delivery y admin)
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      telefono TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      rol TEXT DEFAULT 'delivery',
      activo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creando tabla usuarios:', err);
    else console.log('✅ Tabla usuarios creada');
  });

  // Insertar datos de prueba
  setTimeout(() => {
    insertSampleData();
  }, 1000);
};

const insertSampleData = () => {
  console.log('\n🌱 Insertando datos de prueba...');

  // Pizzerías de ejemplo
  const pizzerias = [
    ['Pizzería Don Juan', 'Las mejores pizzas artesanales de Cotuí', '809-555-0001', 'Calle Duarte #45', 25, 4.5],
    ['La Italiana', 'Sabor auténtico italiano', '809-555-0002', 'Av. Libertad #12', 30, 4.8],
    ['El Horno de Oro', 'Pizzas al horno de leña', '809-555-0003', 'Calle Sánchez #78', 35, 4.2]
  ];

  pizzerias.forEach(([nombre, desc, tel, dir, tiempo, rating]) => {
    db.run(
      `INSERT OR IGNORE INTO pizzerias (nombre, descripcion, telefono, direccion, tiempo_prep, rating) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, desc, tel, dir, tiempo, rating],
      (err) => {
        if (err) console.error('Error insertando pizzería:', err);
        else console.log(`✅ Pizzería "${nombre}" insertada`);
      }
    );
  });

  // Productos de ejemplo (después de un delay para que las pizzerías se inserten)
  setTimeout(() => {
    const productos = [
      // Pizzería Don Juan (id: 1)
      [1, 'Pizza Pepperoni Grande', 'Pizza grande con pepperoni y queso mozzarella', 450, 'pizza', null],
      [1, 'Pizza Hawaiana Mediana', 'Jamón y piña sobre base de queso', 350, 'pizza', null],
      [1, 'Pizza Vegetariana', 'Pimientos, cebolla, tomate, aceitunas', 380, 'pizza', null],
      [1, 'Coca Cola 2L', 'Refresco de cola', 100, 'bebida', null],
      [1, 'Pepsi 2L', 'Refresco de cola', 95, 'bebida', null],
      
      // La Italiana (id: 2)
      [2, 'Pizza Margarita Grande', 'Tomate, albahaca fresca y mozzarella', 420, 'pizza', null],
      [2, 'Pizza Quattro Formaggi', 'Cuatro quesos italianos', 520, 'pizza', null],
      [2, 'Calzone Especial', 'Pizza cerrada rellena', 380, 'pizza', null],
      [2, 'Jugo Natural', 'Jugos de frutas naturales', 80, 'bebida', null],
      
      // El Horno de Oro (id: 3)
      [3, 'Pizza BBQ Chicken', 'Pollo, BBQ y cebolla', 480, 'pizza', null],
      [3, 'Pizza Carnívora', 'Pepperoni, jamón, salchicha, carne', 550, 'pizza', null],
      [3, 'Pizza Especial de la Casa', 'Todos los ingredientes', 600, 'pizza', null],
      [3, 'Agua Mineral', 'Agua embotellada', 50, 'bebida', null]
    ];

    productos.forEach(([piz_id, nombre, desc, precio, cat, img]) => {
      db.run(
        `INSERT INTO productos (pizzeria_id, nombre, descripcion, precio, categoria, imagen_url) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [piz_id, nombre, desc, precio, cat, img],
        (err) => {
          if (err) console.error('Error insertando producto:', err);
        }
      );
    });

    console.log('✅ Productos insertados');

    // Usuario admin de prueba
    import('bcrypt').then(({ default: bcrypt }) => {
      const passwordHash = bcrypt.hashSync('admin123', 10);
      db.run(
        `INSERT OR IGNORE INTO usuarios (nombre, telefono, email, password_hash, rol) 
         VALUES (?, ?, ?, ?, ?)`,
        ['Admin', '809-999-9999', 'admin@cotui.com', passwordHash, 'admin'],
        (err) => {
          if (err) console.error('Error insertando admin:', err);
          else console.log('✅ Usuario admin creado (tel: 809-999-9999, pass: admin123)');
          
          console.log('\n🎉 Base de datos inicializada correctamente!\n');
          process.exit(0);
        }
      );
    });
  }, 2000);
};

// Ejecutar inicialización
initDatabase();
