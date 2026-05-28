const express = require('express');
const router = express.Router();
const {
        register,
        login,
        getMe,
        updateMe,
        deleteUser
        } = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Rutas públicas
router.post('/register', register);
router.post('/login', login);

// Rutas protegidas (requieren token)
router.get('/me', authMiddleware, getMe);           // Leer datos del usuario
router.put('/me', authMiddleware, updateMe);        // Actualizar email/contraseña
router.delete('/me', authMiddleware, deleteUser);   // Eliminar cuenta y perfiles

module.exports = router;