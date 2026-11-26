const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Criterio 2: Modelo de Token con referencia al usuario, token y fecha de creación
const TokenSchema = new Schema({
  _userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Usuario'
  },
  token: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    required: true,
    default: Date.now,
    expires: 43200 // Expira automáticamente en 12 horas (43200 segundos)
  }
});

module.exports = mongoose.model('Token', TokenSchema);
