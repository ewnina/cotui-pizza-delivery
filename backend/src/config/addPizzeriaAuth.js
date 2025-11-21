import db from './database.js';
import bcrypt from 'bcrypt';

const addPizzeriaAuth = () => {
  console.log('🔧 Agregando autenticación a pizzerías...');

  // 1. Agregar columnas de autenticación
  db.run(`
    ALTER TABLE pizzerias ADD COLUMN email TEXT UNIQUE;
  `, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error agregando email:', err);
    }
  });

  db.run(`
    ALTER TABLE pizzerias ADD COLUMN password_hash TEXT;
  `, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error agregando password_hash:', err);
    }
  });

  // 2. Agregar credenciales a pizzerías existentes
  setTimeout(async () => {
    const pizzerias = [
      { id: 1, email: 'donjuan@cotui.com', password: 'pizza123' },
      { id: 2, email: 'italiana@cotui.com', password: 'pizza123' },
      { id: 3, email: 'horno@cotui.com', password: 'pizza123' }
    ];

    for (const piz of pizzerias) {
      const hash = await bcrypt.hash(piz.password, 10);
      db.run(
        'UPDATE pizzerias SET email = ?, password_hash = ? WHERE id = ?',
        [piz.email, hash, piz.id],
        (err) => {
          if (err) {
            console.error(`Error actualizando pizzería ${piz.id}:`, err);
          } else {
            console.log(`✅ Pizzería ${piz.id} actualizada con email: ${piz.email}`);
          }
        }
      );
    }

    console.log('\n🎉 Autenticación agregada!');
    console.log('\nCredenciales de pizzerías:');
    console.log('  Pizzería Don Juan:    donjuan@cotui.com   / pizza123');
    console.log('  La Italiana:          italiana@cotui.com  / pizza123');
    console.log('  El Horno de Oro:      horno@cotui.com     / pizza123');
    console.log('');
    
    process.exit(0);
  }, 1000);
};

addPizzeriaAuth();
