require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Client } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());  // Para parsear JSON en las solicitudes

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

(async () => {
  try {
    await client.connect();
    console.log('Conectado a la base de datos');

    
    await client.query(`
      CREATE TABLE IF NOT EXISTS datos (
        id SERIAL PRIMARY KEY,
        titulo VARCHAR(1000),
        contenido VARCHAR(1000)
      );
    `);

    
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });

    // Endpoint
    app.get('/', async (req, res) => {
      try {
        const result = await client.query('SELECT * FROM datos;');
        res.json(result.rows);
      } catch (err) {
        console.error('Error al obtener datos:', err);
        res.status(500).json({ error: 'Error en la base de datos' });
      }
    });

    
    app.post('/', async (req, res) => {
      const { titulo, contenido } = req.body;
      if (!titulo || !contenido) {
        return res.status(400).json({ error: 'Faltan datos' });
      }
      try {
        const result = await client.query(
          'INSERT INTO datos (titulo, contenido) VALUES ($1, $2) RETURNING *',
          [titulo, contenido]
        );
        res.json(result.rows[0]);
      } catch (err) {
        console.error('Error al insertar:', err);
        res.status(500).json({ error: 'Error en la base de datos' });
      }
    });

    
    app.delete('/:id', async (req, res) => {
      const { id } = req.params;
      try {
        await client.query('DELETE FROM datos WHERE id = $1', [id]);
        res.json({ message: 'Nota eliminada' });
      } catch (err) {
        console.error('Error al eliminar:', err);
        res.status(500).json({ error: 'Error en la base de datos' });
      }
    });

   
    app.put('/:id', async (req, res) => {
      const { id } = req.params;
      const { titulo, contenido } = req.body;
      if (!titulo || !contenido) {
        return res.status(400).json({ error: 'Faltan datos' });
      }
      try {
        const result = await client.query(
          'UPDATE datos SET titulo = $1, contenido = $2 WHERE id = $3 RETURNING *',
          [titulo, contenido, id]
        );
        if (result.rows.length === 0) {
          return res.status(404).json({ error: 'Nota no encontrada' });
        }
        res.json(result.rows[0]);
      } catch (err) {
        console.error('Error al actualizar:', err);
        res.status(500).json({ error: 'Error en la base de datos' });
      }
    });


  } catch (err) {
    console.error('Error en la conexión:', err);
  }
})();