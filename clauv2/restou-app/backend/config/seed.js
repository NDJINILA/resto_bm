const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Utilisateur = require('../models/Utilisateur');
const Etudiant = require('../models/Etudiant');
const Administrateur = require('../models/Administrateur');
const Restaurant = require('../models/Restaurant');
const Menu = require('../models/Menu');
const Reservation = require('../models/Reservation');
const Paiement = require('../models/Paiement');
const Notification = require('../models/Notification');
const QRCode = require('../models/QRCode');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Nettoyer la base
    await Promise.all([
      Utilisateur.deleteMany({}),
      Restaurant.deleteMany({}),
      Menu.deleteMany({}),
      Reservation.deleteMany({}),
      Paiement.deleteMany({}),
      Notification.deleteMany({}),
      QRCode.deleteMany({}),
    ]);
    console.log('🗑️  Base nettoyée');

    // ─── Créer les utilisateurs ─────────────────────────────────
    const admin = await Administrateur.create({
      nom: 'Admin', prenom: 'Principal',
      email: 'admin@univ.ma', motDePasse: 'admin123',
      telephone: '0600000000', matricule: 'ADM001',
    });

    const etudiant1 = await Etudiant.create({
      nom: 'Benali', prenom: 'Youssef',
      email: 'youssef@univ.ma', motDePasse: '1234',
      telephone: '0612345678', numeroEtudiant: 'ETU2024001',
      filiere: 'Informatique', niveauEtude: 'Master 1', boursier: true,
    });

    const etudiant2 = await Etudiant.create({
      nom: 'El Amrani', prenom: 'Sara',
      email: 'sara@univ.ma', motDePasse: '1234',
      telephone: '0698765432', numeroEtudiant: 'ETU2024002',
      filiere: 'Génie Civil', niveauEtude: 'Licence 3', boursier: false,
    });

    const etudiant3 = await Etudiant.create({
      nom: 'Moussaoui', prenom: 'Amine',
      email: 'amine@univ.ma', motDePasse: '1234',
      telephone: '0677889900', numeroEtudiant: 'ETU2024003',
      filiere: 'Mathématiques', niveauEtude: 'Licence 2', boursier: true,
    });

    console.log('👤 Utilisateurs créés');

    // ─── Créer les restaurants ──────────────────────────────────
    const restos = await Restaurant.insertMany([
      { nom: 'Restaurant Central', adresse: 'Campus Principal, Bât. A', capacite: 500, horairesOuverture: '07:00 - 21:00', estOuvert: true, image: '🏛️', gerantId: admin._id },
      { nom: 'Cafétéria Sciences', adresse: 'Faculté des Sciences, RDC', capacite: 200, horairesOuverture: '08:00 - 18:00', estOuvert: true, image: '🔬', gerantId: admin._id },
      { nom: 'Resto Cité U', adresse: 'Cité Universitaire, Bloc 3', capacite: 350, horairesOuverture: '07:00 - 22:00', estOuvert: true, image: '🏠', gerantId: admin._id },
      { nom: 'Snack Lettres', adresse: 'Faculté des Lettres', capacite: 150, horairesOuverture: '09:00 - 17:00', estOuvert: false, image: '📚', gerantId: admin._id },
    ]);
    console.log('🍽️  Restaurants créés');

    // ─── Créer les menus ────────────────────────────────────────
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const menus = await Menu.insertMany([
      { restaurantId: restos[0]._id, date: today, typeRepas: 'Déjeuner', prix: 3.0, plats: ['Couscous au poulet', 'Salade marocaine', 'Fruits de saison'], actif: true },
      { restaurantId: restos[0]._id, date: today, typeRepas: 'Dîner', prix: 2.5, plats: ['Harira', 'Msemen au miel', 'Thé à la menthe'], actif: true },
      { restaurantId: restos[1]._id, date: today, typeRepas: 'Déjeuner', prix: 3.5, plats: ['Tajine de kefta', 'Riz pilaf', 'Yaourt'], actif: true },
      { restaurantId: restos[2]._id, date: today, typeRepas: 'Déjeuner', prix: 2.0, plats: ['Lentilles', 'Pain', 'Orange'], actif: true },
      { restaurantId: restos[2]._id, date: today, typeRepas: 'Dîner', prix: 2.5, plats: ['Soupe de légumes', 'Omelette', 'Salade'], actif: true },
      { restaurantId: restos[0]._id, date: tomorrow, typeRepas: 'Déjeuner', prix: 3.0, plats: ['Poulet rôti', 'Frites', 'Salade composée'], actif: true },
      { restaurantId: restos[1]._id, date: tomorrow, typeRepas: 'Déjeuner', prix: 3.5, plats: ['Poisson grillé', 'Légumes vapeur', 'Dessert'], actif: true },
    ]);
    console.log('📋 Menus créés');

    // ─── Créer des réservations ─────────────────────────────────
    const res1 = await Reservation.create({
      etudiantId: etudiant1._id, menuId: menus[0]._id,
      dateRepas: today, creneauHoraire: '12:00 - 13:00',
      statut: 'confirmée', nombrePersonnes: 1,
    });

    const res2 = await Reservation.create({
      etudiantId: etudiant1._id, menuId: menus[4]._id,
      dateRepas: today, creneauHoraire: '19:00 - 20:00',
      statut: 'en attente', nombrePersonnes: 1,
    });

    const res3 = await Reservation.create({
      etudiantId: etudiant2._id, menuId: menus[2]._id,
      dateRepas: today, creneauHoraire: '12:30 - 13:30',
      statut: 'confirmée', nombrePersonnes: 2,
    });
    console.log('📅 Réservations créées');

    // ─── Créer les paiements ────────────────────────────────────
    await Paiement.create({ reservationId: res1._id, montant: 1.5, methode: 'Bourse', statut: 'payé' });
    await Paiement.create({ reservationId: res3._id, montant: 7.0, methode: 'Espèces', statut: 'payé' });
    console.log('💰 Paiements créés');

    // ─── Créer les QR Codes ─────────────────────────────────────
    await QRCode.generer(res1._id);
    await QRCode.generer(res3._id);
    console.log('📱 QR Codes générés');

    // ─── Créer les notifications ────────────────────────────────
    await Notification.envoyer(etudiant1._id, 'reservation', 'Votre réservation pour le déjeuner est confirmée.');
    await Notification.envoyer(etudiant1._id, 'info', 'Nouveau menu disponible au Restaurant Central !');
    await Notification.envoyer(etudiant1._id, 'rappel', 'Rappel : Déjeuner réservé aujourd\'hui à 12h.');
    await Notification.envoyer(etudiant2._id, 'reservation', 'Votre réservation pour le déjeuner est confirmée.');
    console.log('🔔 Notifications créées');

    console.log('\n✅ Seed terminé avec succès !');
    console.log('\n📧 Comptes de test :');
    console.log('   admin@univ.ma / admin123 (Administrateur)');
    console.log('   youssef@univ.ma / 1234 (Étudiant boursier)');
    console.log('   sara@univ.ma / 1234 (Étudiante)');
    console.log('   amine@univ.ma / 1234 (Étudiant boursier)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur seed:', error);
    process.exit(1);
  }
};

seed();
