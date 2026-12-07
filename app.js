import express from 'express';
import cors from 'cors';
import { pool } from './db.js';

export const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/customers', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('GET /customers error:', err);
    res.status(500).json({ error: 'Kunde inte hamta kunder' });
  }
});

app.get('/customers/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kund hittades inte' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GET /customers/:id error:', err);
    res.status(500).json({ error: 'Kunde inte hamta kund' });
  }
});

app.post('/customers', async (req, res) => {
  const { name, email, city } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Namn och e-post kravs' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO customers (name, email, city) VALUES ($1, $2, $3) RETURNING *',
      [name, email, city || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'E-postadressen finns redan' });
    }
    console.error('POST /customers error:', err);
    res.status(500).json({ error: 'Kunde inte skapa kund' });
  }
});

app.put('/customers/:id', async (req, res) => {
  const { name, email, city } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Namn och e-post kravs' });
  }
  try {
    const result = await pool.query(
      'UPDATE customers SET name = $1, email = $2, city = $3 WHERE id = $4 RETURNING *',
      [name, email, city || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kund hittades inte' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /customers/:id error:', err);
    res.status(500).json({ error: 'Kunde inte uppdatera kund' });
  }
});

app.delete('/customers/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM customers WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kund hittades inte' });
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /customers/:id error:', err);
    res.status(500).json({ error: 'Kunde inte ta bort kund' });
  }
});
