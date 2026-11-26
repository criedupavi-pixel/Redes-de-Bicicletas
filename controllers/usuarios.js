const Usuario = require('../models/usuario');

module.exports = {
  list: async function (req, res, next) {
    try {
      const usuarios = await Usuario.find({});
      res.render('usuarios/index', { usuarios, user: req.user });
    } catch (err) {
      next(err);
    }
  },

  update_get: async function (req, res, next) {
    try {
      const usuario = await Usuario.findById(req.params.id);
      res.render('usuarios/update', { errors: {}, usuario, user: req.user });
    } catch (err) {
      next(err);
    }
  },

  update: async function (req, res, next) {
    try {
      const update_values = { nombre: req.body.nombre };
      await Usuario.findByIdAndUpdate(req.params.id, update_values, { runValidators: true });
      res.redirect('/usuarios');
    } catch (err) {
      res.render('usuarios/update', {
        errors: err.errors || { general: { message: err.message } },
        usuario: { _id: req.params.id, nombre: req.body.nombre, email: req.body.email },
        user: req.user
      });
    }
  },

  create_get: function (req, res) {
    res.render('usuarios/create', { errors: {}, usuario: new Usuario(), previewUrl: null });
  },

  create: async function (req, res) {
    if (req.body.password !== req.body.confirm_password) {
      return res.render('usuarios/create', {
        errors: { confirm_password: { message: 'No coincide con el password ingresado' } },
        usuario: new Usuario({ nombre: req.body.nombre, email: req.body.email }),
        previewUrl: null
      });
    }

    try {
      const nuevoUsuario = await Usuario.create({
        nombre: req.body.nombre,
        email: req.body.email,
        password: req.body.password
      });

      const mailResult = await nuevoUsuario.enviar_email_bienvenida();

      res.render('session/login', {
        info: {
          message: 'Usuario registrado. Se envió un email de bienvenida con el enlace de verificación a ' + nuevoUsuario.email
        },
        previewUrl: mailResult ? mailResult.previewUrl : null
      });
    } catch (err) {
      let errors = err.errors || {};
      if (err.code === 11000) {
        errors = { email: { message: 'Este email ya se encuentra registrado.' } };
      }
      res.render('usuarios/create', {
        errors,
        usuario: new Usuario({ nombre: req.body.nombre, email: req.body.email }),
        previewUrl: null
      });
    }
  },

  delete: async function (req, res, next) {
    try {
      await Usuario.findByIdAndDelete(req.body.id);
      res.redirect('/usuarios');
    } catch (err) {
      next(err);
    }
  }
};
