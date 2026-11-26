const express = require('express');
const router = express.Router();
const passport = require('../config/passport');
const Usuario = require('../models/usuario');
const Bicicleta = require('../models/bicicleta');
const auth = require('../middlewares/auth');

// Página principal (protegida o pública según acceso; aquí mostramos mapa si está logueado o redirigimos)
router.get('/', auth.loggedIn, async function (req, res, next) {
  try {
    const bicis = await Bicicleta.allBicis();
    res.render('index', { title: 'Red de Bicicletas', user: req.user, bicis });
  } catch (err) {
    next(err);
  }
});

// Vistas de Login (Criterio 5 y 7)
router.get('/login', function (req, res) {
  res.render('session/login', { info: null, previewUrl: null });
});

router.post('/login', function (req, res, next) {
  passport.authenticate('local', function (err, user, info) {
    if (err) return next(err);
    if (!user) {
      return res.render('session/login', { info, previewUrl: null });
    }
    req.logIn(user, function (err) {
      if (err) return next(err);
      return res.redirect('/');
    });
  })(req, res, next);
});

// Logout
router.get('/logout', function (req, res, next) {
  req.logout(function (err) {
    if (err) return next(err);
    res.redirect('/login');
  });
});

// Recuperación de password (Criterio 3 y 5)
router.get('/forgotPassword', function (req, res) {
  res.render('session/forgotPassword', { info: null, previewUrl: null });
});

router.post('/forgotPassword', async function (req, res, next) {
  try {
    const usuario = await Usuario.findOne({ email: (req.body.email || '').toLowerCase().trim() });
    if (!usuario) {
      return res.render('session/forgotPassword', {
        info: { message: 'No existe una cuenta registrada con ese email.' },
        previewUrl: null
      });
    }

    const mailResult = await usuario.resetPassword();
    res.render('session/forgotPasswordMessage', {
      email: usuario.email,
      previewUrl: mailResult ? mailResult.previewUrl : null
    });
  } catch (err) {
    next(err);
  }
});

router.get('/resetPassword/:token', async function (req, res, next) {
  try {
    const usuario = await Usuario.findOne({
      passwordResetToken: req.params.token,
      passwordResetTokenExpires: { $gt: Date.now() }
    });

    if (!usuario) {
      return res.render('session/login', {
        info: { message: 'El token de recuperación de contraseña no es válido o ha expirado.' },
        previewUrl: null
      });
    }

    res.render('session/resetPassword', {
      errors: {},
      usuario: usuario
    });
  } catch (err) {
    next(err);
  }
});

router.post('/resetPassword', async function (req, res, next) {
  try {
    const usuario = await Usuario.findOne({
      passwordResetToken: req.body.token,
      passwordResetTokenExpires: { $gt: Date.now() }
    });

    if (!usuario) {
      return res.render('session/login', {
        info: { message: 'El token de recuperación de contraseña no es válido o ha expirado.' },
        previewUrl: null
      });
    }

    if (req.body.password !== req.body.confirm_password) {
      return res.render('session/resetPassword', {
        errors: { confirm_password: { message: 'No coincide con el password ingresado' } },
        usuario: usuario
      });
    }

    usuario.password = req.body.password;
    usuario.passwordResetToken = undefined;
    usuario.passwordResetTokenExpires = undefined;
    await usuario.save();

    res.render('session/login', {
      info: { message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' },
      previewUrl: null
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
