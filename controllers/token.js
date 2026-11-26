const Usuario = require('../models/usuario');
const Token = require('../models/token');

module.exports = {
  confirmationGet: async function (req, res, next) {
    try {
      const token = await Token.findOne({ token: req.params.token });
      if (!token) {
        return res.status(400).render('session/login', {
          info: { message: 'No se encontró un token válido o el enlace ha expirado.' },
          previewUrl: null
        });
      }

      const usuario = await Usuario.findById(token._userId);
      if (!usuario) {
        return res.status(400).render('session/login', {
          info: { message: 'No se encontró un usuario asociado a este token.' },
          previewUrl: null
        });
      }

      if (usuario.verificado) {
        return res.render('session/login', {
          info: { message: 'La cuenta ya estaba verificada. Puedes iniciar sesión.' },
          previewUrl: null
        });
      }

      usuario.verificado = true;
      await usuario.save();
      await Token.deleteOne({ _id: token._id });

      return res.render('session/login', {
        info: { message: '¡Cuenta verificada exitosamente! Ahora puedes iniciar sesión.' },
        previewUrl: null
      });
    } catch (err) {
      next(err);
    }
  }
};
