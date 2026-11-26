const jwt = require('jsonwebtoken');

// Criterio 8: Protege rutas web; si no está logueado redirige al login
function loggedIn(req, res, next) {
  if (req.user) {
    return next();
  } else {
    console.log('Acceso denegado: usuario sin sesión activa, redirigiendo a /login');
    return res.redirect('/login');
  }
}

// Criterio 10: Valida el token JWT en las peticiones API (Postman)
function validarUsuario(req, res, next) {
  const token = req.headers['x-access-token'] ||
    (req.headers['authorization'] && req.headers['authorization'].startsWith('Bearer ')
      ? req.headers['authorization'].slice(7)
      : null);

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Acceso denegado. No se proporcionó un token de autenticación válido.',
      data: null
    });
  }

  jwt.verify(token, req.app.get('secretKey'), function (err, decoded) {
    if (err) {
      return res.status(401).json({
        status: 'error',
        message: 'Token inválido o expirado: ' + err.message,
        data: null
      });
    } else {
      req.body.userId = decoded.id;
      req.userId = decoded.id;
      next();
    }
  });
}

module.exports = {
  loggedIn,
  validarUsuario
};
