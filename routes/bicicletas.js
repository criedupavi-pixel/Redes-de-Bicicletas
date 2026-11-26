const express = require('express');
const router = express.Router();
const bicicletaController = require('../controllers/bicicleta');
const auth = require('../middlewares/auth');

// Todas las rutas web de bicicletas protegidas con loggedIn (Criterio 8)
router.get('/', auth.loggedIn, bicicletaController.bicicleta_list);
router.get('/create', auth.loggedIn, bicicletaController.bicicleta_create_get);
router.post('/create', auth.loggedIn, bicicletaController.bicicleta_create_post);
router.get('/:id/update', auth.loggedIn, bicicletaController.bicicleta_update_get);
router.post('/:id/update', auth.loggedIn, bicicletaController.bicicleta_update_post);
router.post('/:id/delete', auth.loggedIn, bicicletaController.bicicleta_delete_post);

module.exports = router;
