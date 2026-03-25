const Menu = require('../models/Menu');
const Restaurant = require('../models/Restaurant');

exports.getAll = async (req, res) => {
  try {
    const { date, typeRepas, restaurantId, actif } = req.query;
    const filtre = {};
    if (restaurantId) filtre.restaurantId = restaurantId;
    if (typeRepas) filtre.typeRepas = typeRepas;
    if (actif !== undefined) filtre.actif = actif === 'true';
    if (date) {
      const d = new Date(date); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      filtre.date = { $gte: d, $lt: next };
    }
    const menus = await Menu.find(filtre).populate('restaurantId', 'nom adresse image').sort({ date: 1 });
    res.json({ success: true, count: menus.length, data: menus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id).populate('restaurantId', 'nom adresse image');
    if (!menu) return res.status(404).json({ success: false, message: 'Menu introuvable.' });
    res.json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.creer = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.body.restaurantId);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant introuvable.' });
    const menu = await Menu.create(req.body);
    res.status(201).json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifier = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!menu) return res.status(404).json({ success: false, message: 'Menu introuvable.' });
    res.json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimer = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu introuvable.' });
    res.json({ success: true, message: 'Menu supprimé.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
