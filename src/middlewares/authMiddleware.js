const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // 1. Buscamos el header Authorization
  const authHeader = req.header('Authorization');
  
  // 2. Verificamos que exista y que empiece con 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ msg: 'No hay token o el formato es incorrecto, permiso no válido' });
  }

  // 3. Extraemos solo el token (lo que está después del espacio)
  const token = authHeader.split(' ')[1];

  try {
    // 4. Verificamos con la firma secreta de tu .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 5. Metemos los datos decodificados en el objeto req
    req.user = decoded; 
    
    // 6. Le damos el paso al controlador
    next();
  } catch (error) {
    res.status(401).json({ msg: 'Token no es válido o ha expirado' });
  }
};