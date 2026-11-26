const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const Usuario = require('../models/usuario');

// Estrategia Local con email y password (Criterio 7)
passport.use(new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password'
  },
  async function (email, password, done) {
    try {
      const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() });
      if (!usuario) {
        return done(null, false, { message: 'Email no existente o incorrecto.' });
      }
      if (!usuario.validPassword(password)) {
        return done(null, false, { message: 'Password incorrecto.' });
      }
      if (!usuario.verificado) {
        return done(null, false, { message: 'Tu cuenta no ha sido verificada. Revisa tu email.' });
      }
      return done(null, usuario);
    } catch (err) {
      return done(err);
    }
  }
));

// Criterio 6: serializeUser y deserializeUser en passport.js
passport.serializeUser(function (user, cb) {
  cb(null, user.id);
});

passport.deserializeUser(async function (id, cb) {
  try {
    const usuario = await Usuario.findById(id);
    cb(null, usuario);
  } catch (err) {
    cb(err);
  }
});

module.exports = passport;
