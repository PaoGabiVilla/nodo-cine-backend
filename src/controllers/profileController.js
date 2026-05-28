const Profile = require('../models/Profile');
const User = require('../models/User');

// --- CREAR PERFIL ---
exports.createProfile = async (req, res) => {
  try {
    const { name, type, avatarUrl } = req.body;
    
    const newProfile = new Profile({
      name,
      type, // 'adulto' o 'niño'
      avatarUrl,
      userId: req.user.id 
    });

    const savedProfile = await newProfile.save();

    // Vinculamos el perfil al usuario dueño de la cuenta
    await User.findByIdAndUpdate(req.user.id, { 
      $push: { profiles: savedProfile._id } 
    });

    res.status(201).json(savedProfile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error al crear perfil' });
  }
};

// --- OBTENER PERFILES ---
exports.getProfiles = async (req, res) => {
  try {
    // Solo traemos los perfiles que pertenecen al usuario logueado
    const profiles = await Profile.find({ userId: req.user.id });
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ msg: 'Error al obtener perfiles' });
  }
};

// --- AGREGAR A WATCHLIST (BLINDADO) ---
exports.addToWatchlist = async (req, res) => {
  try {
    const { profileId, movie } = req.body;

    const profile = await Profile.findByIdAndUpdate(
      profileId,
      // BLINDAJE: $addToSet evita duplicados en la base de datos
      { $addToSet: { watchlist: movie } }, 
      { returnDocument: 'after' } // Reemplaza a { new: true } para evitar warnings
    );

    if (!profile) return res.status(404).json({ msg: 'Perfil no encontrado' });

    // Enviamos el profile completo para que el Context de React se mantenga íntegro
    res.json({ msg: 'Película agregada a tu lista', profile });
  } catch (error) {
    console.error("Error al agregar:", error);
    res.status(500).json({ msg: 'Error al agregar a la watchlist' });
  }
};

// --- ELIMINAR DE WATCHLIST (REPARADO) ---
exports.removeFromWatchlist = async (req, res) => {
  try {
    const { profileId, movieId } = req.params;

    const profile = await Profile.findByIdAndUpdate(
      profileId,
      // Buscamos dentro del array el objeto que tenga ese movieId y lo sacamos.
      // Forzamos String(movieId) para asegurar coincidencia exacta.
      { $pull: { watchlist: { movieId: String(movieId) } } }, 
      { returnDocument: 'after' } // Evita warnings y nos da el perfil actualizado
    );

    if (!profile) return res.status(404).json({ msg: 'Perfil no encontrado' });

    // Devolvemos el profile entero para que el frontend no pierda datos del perfil activo
    res.json({ msg: 'Película eliminada de tu lista', profile });
  } catch (error) {
    console.error("Error al eliminar:", error);
    res.status(500).json({ msg: 'Error al eliminar de la watchlist' });
  }
};

// --- EDITAR PERFIL ---
exports.updateProfile = async (req, res) => {
  try {
    const { name, type, avatarUrl } = req.body;
    // Buscamos el perfil por ID y aseguramos que pertenezca al usuario actual
    const profile = await Profile.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { name, type, avatarUrl },
      { new: true }
    );
    if (!profile) return res.status(404).json({ msg: 'Perfil no encontrado' });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ msg: 'Error al actualizar perfil' });
  }
};

// --- ELIMINAR PERFIL ---
exports.deleteProfile = async (req, res) => {
  try {
    const profile = await Profile.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!profile) return res.status(404).json({ msg: 'Perfil no encontrado' });

    // Lo sacamos también del array del Usuario
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { profiles: req.params.id }
    });

    res.json({ msg: 'Perfil eliminado con éxito' });
  } catch (error) {
    res.status(500).json({ msg: 'Error al eliminar perfil' });
  }
};