const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  make: { type: String, required: true, trim: true, maxlength: 50 },
  model: { type: String, required: true, trim: true, maxlength: 50 },
  color: { type: String, trim: true, lowercase: true, maxlength: 30 },
});

vehicleSchema.statics.fields = ['make', 'model', 'color'];

module.exports = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);
