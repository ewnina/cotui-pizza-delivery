import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'database', 'cotui.db');
const db = new sqlite3.Database(dbPath);

// Teléfonos SIN guiones
const deliveries = [
  { id: 1, telefono: '8091111111', password: 'delivery123' },
  { id: 2, telefono: '8092222222', password: 'delivery123' },
  { id: 3, telefono: '8093333333', password: 'delivery123' }
];

async function setupDeliveryAuth() {
  console.log('🔐 Configurando autenticación de deliveries...\n');

  for (const delivery of deliveries) {
    try {
      const hash = await bcrypt.hash(delivery.password, 10);
      
      await new Promise((resolve, reject) => {
        // Actualizar teléfono Y password
        db.run(
          'UPDATE deliveries SET telefono = ?, password_hash = ? WHERE id = ?',
          [delivery.telefono, hash, delivery.id],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });

      console.log(`✅ Delivery ID ${delivery.id}: ${delivery.telefono} / ${delivery.password}`);
    } catch (err) {
      console.error(`❌ Error con delivery ${delivery.id}:`, err);
    }
  }

  db.close();
  console.log('\n✅ Configuración completada');
  console.log('\n📱 Credenciales de Delivery (SIN GUIONES):');
  console.log('  8091111111 / delivery123');
  console.log('  8092222222 / delivery123');
  console.log('  8093333333 / delivery123');
}

setupDeliveryAuth().catch(console.error);
