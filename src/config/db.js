const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Esto busca la variable MONGO_URI en tu archivo .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error en la conexión: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;