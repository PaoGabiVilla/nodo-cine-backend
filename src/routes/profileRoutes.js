const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const authMiddleware = require('../middlewares/authMiddleware');

// --- Perfiles ---
router.post('/', authMiddleware, profileController.createProfile);
router.get('/', authMiddleware, profileController.getProfiles);

// --- Watchlist ---
// Agregar película
router.post('/watchlist', authMiddleware, profileController.addToWatchlist);

// BORRAR película (Esta es la que te faltaba)
router.delete('/watchlist/:profileId/:movieId', authMiddleware, profileController.removeFromWatchlist);

// --- RUTAS NUEVAS PARA EDITAR Y BORRAR ---
router.put('/:id', authMiddleware, profileController.updateProfile);
router.delete('/:id', authMiddleware, profileController.deleteProfile);

module.exports = router;