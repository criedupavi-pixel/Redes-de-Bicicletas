const Bicicleta = require('../../models/bicicleta');

exports.bicicleta_list = async function (req, res, next) {
  try {
    const bicis = await Bicicleta.allBicis();
    res.status(200).json({
      status: 'success',
      bicicletas: bicis
    });
  } catch (err) {
    next(err);
  }
};

exports.bicicleta_create = async function (req, res, next) {
  try {
    const bici = Bicicleta.createInstance(
      Number(req.body.code),
      req.body.color,
      req.body.modelo,
      [Number(req.body.lat), Number(req.body.lng)]
    );
    await Bicicleta.add(bici);
    res.status(201).json({
      status: 'success',
      bicicleta: bici
    });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

exports.bicicleta_update = async function (req, res, next) {
  try {
    const bici = await Bicicleta.findByCode(req.body.code);
    if (!bici) {
      return res.status(404).json({ status: 'error', message: 'Bicicleta no encontrada' });
    }
    bici.color = req.body.color || bici.color;
    bici.modelo = req.body.modelo || bici.modelo;
    if (req.body.lat !== undefined && req.body.lng !== undefined) {
      bici.ubicacion = [Number(req.body.lat), Number(req.body.lng)];
    }
    await bici.save();
    res.status(200).json({
      status: 'success',
      bicicleta: bici
    });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

exports.bicicleta_delete = async function (req, res, next) {
  try {
    await Bicicleta.removeByCode(req.body.code);
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};
