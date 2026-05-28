module.exports = (req, res, next) => {
  // Verificamos si el usuario autenticado tiene el rol de administrador
  if (req.user && req.user.role === 'admin') {
    return next(); // Tiene permiso, continúa al controlador
  }
  
  return res.status(403).json({ 
    msg: 'Acceso denegado: Se requieren permisos de Administrador' 
  });
};