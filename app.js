require('dotenv').config();
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const mongoose = require('mongoose');
const passport = require('./config/passport');
const auth = require('./middlewares/auth');
const Bicicleta = require('./models/bicicleta');

const indexRouter = require('./routes/index');
const usuariosRouter = require('./routes/usuarios');
const tokenRouter = require('./routes/token');
const bicicletasRouter = require('./routes/bicicletas');
const authAPIRouter = require('./routes/api/auth');
const bicicletasAPIRouter = require('./routes/api/bicicletas');

const app = express();

// Clave secreta para JWT (Criterio 9 y 10)
app.set('secretKey', process.env.JWT_SECRET || 'clave_secreta_jwt_red_bicicletas_2026');

// Conexión a MongoDB
const mongoDB = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/red_bicicletas';
mongoose.connect(mongoDB)
  .then(async () => {
    console.log('Conectado exitosamente a MongoDB:', mongoDB);
    // Sembrar bicicletas iniciales en Tegucigalpa si la colección está vacía
    const count = await Bicicleta.countDocuments();
    if (count === 0) {
      await Bicicleta.create([
        { code: 1, color: 'Rojo', modelo: 'Urbana', ubicacion: [14.0818, -87.2068] },
        { code: 2, color: 'Azul', modelo: 'Montaña', ubicacion: [14.0906, -87.1856] },
        { code: 3, color: 'Verde', modelo: 'Eléctrica', ubicacion: [14.0723, -87.1921] }
      ]);
      console.log('Bicicletas iniciales sembradas en MongoDB.');
    }
  })
  .catch((err) => console.error('Error de conexión a MongoDB:', err));

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de Express Session y Passport (Criterio 6 y 8)
app.use(session({
  secret: process.env.SESSION_SECRET || 'clave_secreta_sesion_red_bicicletas_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(passport.initialize());
app.use(passport.session());

// Rutas Web
app.use('/', indexRouter);
app.use('/usuarios', usuariosRouter);
app.use('/token', tokenRouter);
app.use('/bicicletas', bicicletasRouter);

// Rutas API (Criterio 9 y 10)
app.use('/api/auth', authAPIRouter);
app.use('/api/bicicletas', auth.validarUsuario, bicicletasAPIRouter);

// Catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// Error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  if (req.originalUrl.startsWith('/api/')) {
    return res.json({ status: 'error', message: err.message });
  }
  res.render('error');
});

module.exports = app;
