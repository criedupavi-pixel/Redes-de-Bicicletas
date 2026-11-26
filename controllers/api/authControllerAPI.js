const Usuario = require('../../models/usuario');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports = {
  authenticate: async function (req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({
          status: 'error',
          message: 'Debe enviar email y password',
          data: null
        });
      }

      const userInfo = await Usuario.findOne({ email: email.toLowerCase().trim() });
      if (!userInfo) {
        return res.status(401).json({
          status: 'error',
          message: 'Email o password inválido',
          data: null
        });
      }

      if (bcrypt.compareSync(password, userInfo.password)) {
        if (!userInfo.verificado) {
          return res.status(403).json({
            status: 'error',
            message: 'Cuenta no verificada. Verifique su correo electrónico antes de autenticarse.',
            data: null
          });
        }

        const token = jwt.sign(
          { id: userInfo._id, email: userInfo.email },
          req.app.get('secretKey'),
          { expiresIn: '7d' }
        );

        return res.status(200).json({
          status: 'success',
          message: 'Usuario encontrado y autenticado!',
          data: {
            usuario: {
              _id: userInfo._id,
              nombre: userInfo.nombre,
              email: userInfo.email,
              verificado: userInfo.verificado
            },
            token: token
          }
        });
      } else {
        return res.status(401).json({
          status: 'error',
          message: 'Email o password inválido',
          data: null
        });
      }
    } catch (err) {
      next(err);
    }
  },

  forgotPassword: async function (req, res, next) {
    try {
      const usuario = await Usuario.findOne({ email: (req.body.email || '').toLowerCase().trim() });
      if (!usuario) {
        return res.status(404).json({
          status: 'error',
          message: 'No existe un usuario con ese email',
          data: null
        });
      }
      const mailResult = await usuario.resetPassword();
      return res.status(200).json({
        status: 'success',
        message: 'Se envió un correo para restablecer la contraseña',
        previewUrl: mailResult ? mailResult.previewUrl : null
      });
    } catch (err) {
      next(err);
    }
  }
};
