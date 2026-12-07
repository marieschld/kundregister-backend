import 'dotenv/config';
import { app } from './app.js';
import { initDb } from './db.js';

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    if (process.env.DB_HOST) {
      await initDb();
      console.log('Databastabell verifierad');
    }
    app.listen(PORT, () => {
      console.log(`Servern kor pa port ${PORT}`);
    });
  } catch (err) {
    console.error('Kunde inte starta servern:', err);
    process.exit(1);
  }
}

start();
