const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  avatarUrl: { type: String, default: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  type: { type: String, enum: ['adulto', 'niño'], default: 'adulto' },
  watchlist: [{
    movieId: { type: String },
    title: { type: String },
    poster_path: { type: String },
    addedAt: { type: Date, default: Date.now }
  }], 
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);