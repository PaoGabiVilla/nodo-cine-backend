const axios = require('axios');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

// ==========================================
// 🚀 ACCIONES DEL CATÁLOGO LOCAL (CRUD & FILTROS)
// ==========================================

exports.getLocalMovies = async (req, res) => {
  try {
    const { genre, title, isKid } = req.query;
    let query = {};

    if (genre) {
      query.genre = new RegExp(genre, 'i');
    }

    if (title) {
      query.title = new RegExp(title, 'i');
    }

    if (isKid === 'true') {
      query.forKids = true;
    }

    const movies = await Movie.find(query);
    res.json(movies);
  } catch (error) {
    console.error('Error en getLocalMovies:', error.message);
    res.status(500).json({ msg: 'Error al obtener películas locales' });
  }
};

exports.createMovie = async (req, res) => {
  try {
    const nuevaPeli = new Movie(req.body);
    const peliGuardada = await nuevaPeli.save();
    res.status(201).json(peliGuardada);
  } catch (error) {
    console.error('Error en createMovie:', error.message);
    res.status(400).json({ msg: 'Error al crear la película en el catálogo' });
  }
};

exports.updateMovie = async (req, res) => {
  try {
    const peliActualizada = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!peliActualizada) {
      return res.status(404).json({ msg: 'Película no encontrada' });
    }
    res.json(peliActualizada);
  } catch (error) {
    console.error('Error en updateMovie:', error.message);
    res.status(400).json({ msg: 'Error al actualizar la película' });
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const peliEliminada = await Movie.findByIdAndDelete(req.params.id);
    if (!peliEliminada) {
      return res.status(404).json({ msg: 'Película no encontrada' });
    }
    res.json({ msg: 'Película eliminada correctamente' });
  } catch (error) {
    console.error('Error en deleteMovie:', error.message);
    res.status(500).json({ msg: 'Error al eliminar la película' });
  }
};

// ==========================================
// 🌐 CONSUMO DE API EXTERNA (TMDB)
// ==========================================

exports.searchMovies = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || query.trim() === '') {
      return res.status(400).json({ msg: 'Por favor, ingresa un término de búsqueda' });
    }

    if (!process.env.TMDB_KEY) {
      return res.status(500).json({ msg: 'Error de configuración en el servidor' });
    }

    const response = await axios.get('https://api.themoviedb.org/3/search/movie', {
      params: {
        api_key: process.env.TMDB_KEY,
        query: query,
        language: 'es-ES',
        include_adult: false,
      },
    });
    res.json(response.data.results);
  } catch (error) {
    console.error('Error en searchMovies:', error.message);
    if (error.response) {
      return res.status(error.response.status).json({
        msg: 'Error desde TMDB',
        error: error.response.data,
      });
    }
    res.status(500).json({ msg: 'Error al buscar películas' });
  }
};

exports.getTrendingMovies = async (req, res) => {
  try {
    if (!process.env.TMDB_KEY) {
      return res.status(500).json({ msg: 'Configuración incompleta' });
    }

    const response = await axios.get('https://api.themoviedb.org/3/trending/movie/week', {
      params: {
        api_key: process.env.TMDB_KEY,
        language: 'es-ES',
      },
    });
    res.json(response.data.results);
  } catch (error) {
    console.error('Error Trending:', error.message);
    res.status(500).json({ msg: 'Error al obtener tendencias' });
  }
};

// ==========================================
// 🔍 DETALLE DE PELÍCULA POR ID (CORREGIDO)
// ==========================================

exports.getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Buscando película con ID: ${id}`);

    if (!id) {
      return res.status(400).json({ msg: 'ID de película requerido' });
    }

    let movie = null;

    // 1. Intentar buscar en BD local por _id
    if (mongoose.Types.ObjectId.isValid(id)) {
      movie = await Movie.findById(id);
      if (movie) console.log('Encontrada por _id');
    }

    // 2. Buscar por externalId SOLO si el id es numérico (evita NaN)
    if (!movie && !isNaN(id)) {
      movie = await Movie.findOne({ externalId: Number(id) });
      if (movie) console.log('Encontrada por externalId');
    }

    // 3. Buscar en TMDB si no hay local y el ID parece numérico
    if (!movie && !isNaN(id) && process.env.TMDB_KEY) {
      console.log(`Buscando en TMDB con ID: ${id}`);
      try {
        const response = await axios.get(`https://api.themoviedb.org/3/movie/${id}`, {
          params: {
            api_key: process.env.TMDB_KEY,
            language: 'es-ES',
          },
        });
        console.log('Película obtenida de TMDB');
        return res.json(response.data);
      } catch (tmdbError) {
        console.error('Error al obtener de TMDB:');
        if (tmdbError.response) {
          console.error(`Status: ${tmdbError.response.status}`);
          console.error('Data:', tmdbError.response.data);
        } else {
          console.error('Mensaje:', tmdbError.message);
        }
        // Continuamos para devolver 404 abajo
      }
    }

    if (movie) {
      return res.json(movie);
    }

    console.log('Película no encontrada en ningún lado');
    return res.status(404).json({ msg: 'Película no encontrada' });
  } catch (error) {
    console.error('Error inesperado en getMovieById:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ msg: 'Error interno del servidor', detalle: error.message });
  }
};

// ==========================================
// 🎬 OBTENER VIDEOS (TRAILERS) DE TMDB
// ==========================================

exports.getMovieVideos = async (req, res) => {
  const { id } = req.params;
  console.log(`Obteniendo videos para TMDB ID: ${id}`);

  if (!id) {
    return res.status(400).json({ msg: 'ID de película requerido' });
  }

  try {
    if (!process.env.TMDB_KEY) {
      return res.status(500).json({ msg: 'Error de configuración en el servidor' });
    }

    const response = await axios.get(`https://api.themoviedb.org/3/movie/${id}/videos`, {
      params: {
        api_key: process.env.TMDB_KEY,
        language: 'es-ES',
      },
    });

    const trailers = response.data.results.filter(
      (video) => video.type === 'Trailer' && video.site === 'YouTube'
    );

    console.log(`Se encontraron ${trailers.length} trailers`);
    res.json(trailers);
  } catch (error) {
    console.error('Error en getMovieVideos:', error.message);
    if (error.response) {
      console.error('Status TMDB:', error.response.status);
      console.error('Data:', error.response.data);
      return res.status(error.response.status).json({
        msg: 'Error desde TMDB',
        error: error.response.data,
      });
    }
    res.status(500).json({ msg: 'Error al obtener videos de la película' });
  }
};