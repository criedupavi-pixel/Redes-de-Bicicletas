const Bicicleta = require('../models/bicicleta');

exports.bicicleta_list = async function (req, res, next) {
  try {
    const bicis = await Bicicleta.allBicis();
    res.render('bicicletas/index', { bicis, user: req.user });
  } catch (err) {
    next(err);
  }
};

exports.bicicleta_create_get = function (req, res) {
  res.render('bicicletas/create', { user: req.user });
};

exports.bicicleta_create_post = async function (req, res, next) {
  try {
    const bici = Bicicleta.createInstance(
      Number(req.body.code),
      req.body.color,
      req.body.modelo,
      [Number(req.body.lat), Number(req.body.lng)]
    );
    await Bicicleta.add(bici);
    res.redirect('/bicicletas');
  } catch (err) {
    next(err);
  }
};

exports.bicicleta_update_get = async function (req, res, next) {
  try {
    const bici = await Bicicleta.findByCode(req.params.id);
    res.render('bicicletas/update', { bici, user: req.user });
  } catch (err) {
    next(err);
  }
};

exports.bicicleta_update_post = async function (req, res, next) {
  try {
    const bici = await Bicicleta.findByCode(req.params.id);
    if (bici) {
      bici.color = req.body.color;
      bici.modelo = req.body.modelo;
      bici.ubicacion = [Number(req.body.lat), Number(req.body.lng)];
      await bici.save();
    }
    res.redirect('/bicicletas');
  } catch (err) {
    next(err);
  }
};

exports.bicicleta_delete_post = async function (req, res, next) {
  try {
    await Bicicleta.removeByCode(req.body.code);
    res.redirect('/bicicletas');
  } catch (err) {
    next(err);
  }
};
