const Restaurant = require('../models/Restaurant');
const Menu = require('../models/Menu');

exports.getAll = async (req, res) => {
  try {
    const filtre = {};
    if (req.query.estOuvert !== undefined) filtre.estOuvert = req.query.estOuvert === 'true';
    const restaurants = await Restaurant.find(filtre).populate('gerantId', 'nom prenom');
    res.json({ success: true, count: restaurants.length, data: restaurants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate('gerantId', 'nom prenom');
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant introuvable.' });
    res.json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMenus = async (req, res) => {
  try {
    const filtre = { restaurantId: req.params.id, actif: true };
    if (req.query.date) {
      const d = new Date(req.query.date); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      filtre.date = { $gte: d, $lt: next };
    }
    const menus = await Menu.find(filtre).sort({ date: 1, typeRepas: 1 });
    res.json({ success: true, count: menus.length, data: menus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.creer = async (req, res) => {
  try {
    req.body.gerantId = req.utilisateur._id;
    const restaurant = await Restaurant.create(req.body);
    res.status(201).json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifier = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant introuvable.' });
    res.json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimer = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant introuvable.' });
    res.json({ success: true, message: 'Restaurant supprimé.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleOuverture = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant introuvable.' });
    restaurant.estOuvert = !restaurant.estOuvert;
    await restaurant.save();
    res.json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
