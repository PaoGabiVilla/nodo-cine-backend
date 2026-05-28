const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    posterPath: { type: String, default: '' }, // URL de la imagen
    backdropPath: { type: String, default: '' },
    genre: { type: String, required: true }, // Para el filtro avanzado
    adult: { type: Boolean, default: false }, // true = +18, false = Apto niños
    forKids: { type: Boolean, default: false }, // true = apto para niños (menores de 13)
    externalId: { type: Number, default: null }, // ID de la API externa (TMDB)
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Movie', MovieSchema);