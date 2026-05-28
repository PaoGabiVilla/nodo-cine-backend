const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Profile = require('../models/Profile'); // Importado al inicio para usarlo en deleteUser

// REGISTRO
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'El usuario ya existe' });

    user = new User({ email, password });
    await user.save();
    res.status(201).json({ msg: 'Usuario creado con éxito' });
  } catch (error) {
    res.status(500).json({ msg: 'Error al registrar' });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Credenciales inválidas' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Credenciales inválidas' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ token, user: { id: user._id, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ msg: 'Error en el login' });
  }
};

// OBTENER USUARIO ACTUAL (READ)
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ msg: 'Error al obtener usuario' });
  }
};

// ACTUALIZAR USUARIO (UPDATE)
exports.updateMe = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscamos el usuario
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });

    // Si cambia el email
    if (email) user.email = email;

    // Si cambia la contraseña, la asignamos (el hash se hará en el pre-save)
    if (password) user.password = password;

    // Solo guardamos si realmente hubo cambios
    if (email || password) {
      await user.save();
      return res.json({ msg: 'Usuario actualizado correctamente' });
    }

    // Si no se envió ni email ni password
    res.status(400).json({ msg: 'No se enviaron datos para actualizar' });
  } catch (error) {
    res.status(400).json({ msg: 'Error al actualizar usuario' });
  }
};

// ELIMINAR USUARIO (Y SUS PERFILES)
exports.deleteUser = async (req, res) => {
  try {
    // 1. Borramos perfiles del usuario
    await Profile.deleteMany({ userId: req.user.id });

    // 2. Borramos al usuario
    await User.findByIdAndDelete(req.user.id);

    res.json({ msg: 'Cuenta y perfiles eliminados correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error al eliminar la cuenta' });
  }
};