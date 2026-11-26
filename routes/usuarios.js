const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarios');
const auth = require('../middlewares/auth');

// Registro público (Criterio 4 y 5)
router.get('/create', usuarioController.create_get);
router.post('/create', usuarioController.create);

// Rutas protegidas (Criterio 8)
router.get('/', auth.loggedIn, usuarioController.list);
router.get('/:id/update', auth.loggedIn, usuarioController.update_get);
router.post('/:id/update', auth.loggedIn, usuarioController.update);
router.post('/:id/delete', auth.loggedIn, usuarioController.delete);

module.exports = router;
