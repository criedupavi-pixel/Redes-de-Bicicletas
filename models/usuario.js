const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const Token = require('./token');
const mailer = require('../mailer/mailer');

const Schema = mongoose.Schema;
const saltRounds = 10;

const validateEmail = function (email) {
  const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

// Criterio 1: Atributos con sus restricciones correspondientes
const usuarioSchema = new Schema({
  nombre: {
    type: String,
    trim: true,
    required: [true, 'El nombre es obligatorio']
  },
  email: {
    type: String,
    trim: true,
    required: [true, 'El email es obligatorio'],
    lowercase: true,
    unique: true,
    validate: [validateEmail, 'Por favor, ingrese un email válido'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Por favor, ingrese un email válido']
  },
  password: {
    type: String,
    required: [true, 'El password es obligatorio'],
    minlength: [6, 'El password debe tener al menos 6 caracteres']
  },
  passwordResetToken: {
    type: String
  },
  passwordResetTokenExpires: {
    type: Date
  },
  verificado: {
    type: Boolean,
    default: false
  }
});

// Hash de contraseña antes de guardar
usuarioSchema.pre('save', function (next) {
  if (this.isModified('password')) {
    this.password = bcrypt.hashSync(this.password, saltRounds);
  }
  next();
});

// Validación de contraseña en login
usuarioSchema.methods.validPassword = function (password) {
  return bcrypt.compareSync(password, this.password);
};

// Criterio 3 y 4: Envío de email de bienvenida con enlace de verificación
usuarioSchema.methods.enviar_email_bienvenida = async function () {
  const token = new Token({
    _userId: this._id,
    token: crypto.randomBytes(16).toString('hex')
  });

  await token.save();

  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const verificationUrl = `${baseUrl}/token/confirmation/${token.token}`;

  const mailOptions = {
    from: process.env.MAIL_FROM || 'no-reply@redbicicletas.hn',
    to: this.email,
    subject: 'Verificación de cuenta - Red de Bicicletas',
    text: `Hola ${this.nombre},\n\nPor favor verifica tu cuenta haciendo clic en el siguiente enlace:\n${verificationUrl}\n`,
    html: `
      <h2>¡Bienvenido a Red de Bicicletas, ${this.nombre}!</h2>
      <p>Para activar tu cuenta y poder iniciar sesión, haz clic en el siguiente enlace:</p>
      <p><a href="${verificationUrl}">${verificationUrl}</a></p>
      <p>Este enlace expirará en 12 horas.</p>
    `
  };

  return mailer.sendMail(mailOptions);
};

// Criterio 3 y 5: Envío de email para restablecer contraseña
usuarioSchema.methods.resetPassword = async function () {
  this.passwordResetToken = crypto.randomBytes(16).toString('hex');
  this.passwordResetTokenExpires = Date.now() + 3600000; // 1 hora
  await this.save();

  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const resetUrl = `${baseUrl}/resetPassword/${this.passwordResetToken}`;

  const mailOptions = {
    from: process.env.MAIL_FROM || 'no-reply@redbicicletas.hn',
    to: this.email,
    subject: 'Recuperación de contraseña - Red de Bicicletas',
    text: `Hola ${this.nombre},\n\nRecibimos una solicitud para restablecer tu contraseña. Haz clic en el enlace:\n${resetUrl}\n`,
    html: `
      <h2>Recuperación de Contraseña</h2>
      <p>Hola ${this.nombre}, haz clic en el siguiente enlace para crear una nueva contraseña:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Si no solicitaste este cambio, ignora este correo.</p>
    `
  };

  return mailer.sendMail(mailOptions);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
