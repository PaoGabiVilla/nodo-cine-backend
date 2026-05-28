const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// --- RUTAS PÚBLICAS/USUARIO ---
router.get('/trending', authMiddleware, movieController.getTrendingMovies);
router.get('/search', authMiddleware, movieController.searchMovies);
router.get('/local', authMiddleware, movieController.getLocalMovies);

// --- VIDEOS DE UNA PELÍCULA (TMDB) ---
router.get('/:id/videos', authMiddleware, movieController.getMovieVideos);

// --- DETALLE DE PELÍCULA ---
router.get('/:id', authMiddleware, movieController.getMovieById);

// --- RUTAS ADMINISTRATIVAS ---
router.post('/', authMiddleware, adminMiddleware, movieController.createMovie);
router.put('/:id', authMiddleware, adminMiddleware, movieController.updateMovie);
router.delete('/:id', authMiddleware, adminMiddleware, movieController.deleteMovie);

module.exports = router;