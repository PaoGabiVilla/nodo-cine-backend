require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// 1. Importar Rutas
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const movieRoutes = require('./routes/movieRoutes');

const app = express();

// 2. Conectar DB
connectDB();

// 3. Middlewares
app.use(cors()); // Esto permite que cualquier origen (tu futuro React) le pida datos.
app.use(express.json());

// 4. Uso de Rutas
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/movies', movieRoutes);

app.get('/', (req, res) => {
  res.send('🎬 API de Nodo Cine en línea');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});