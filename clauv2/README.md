# 🍽️ RestoU — Application de Réservation Restaurant Universitaire

Application mobile full-stack (React + Node.js/Express + MongoDB) pour la gestion des réservations dans les restaurants universitaires.

---

## 📐 Architecture du projet

```
restou-app/
├── backend/                          # API REST (Node.js + Express)
│   ├── config/
│   │   ├── db.js                     # Connexion MongoDB
│   │   └── seed.js                   # Données de test
│   ├── controllers/
│   │   ├── auth.controller.js        # Connexion / Inscription / Profil
│   │   ├── restaurant.controller.js  # CRUD Restaurants
│   │   ├── menu.controller.js        # CRUD Menus
│   │   ├── reservation.controller.js # Réservations + Stats
│   │   ├── paiement.controller.js    # Paiements + Reçus
│   │   ├── notification.controller.js# Notifications
│   │   ├── qrcode.controller.js      # QR Codes
│   │   └── utilisateur.controller.js # Gestion utilisateurs (Admin)
│   ├── middleware/
│   │   └── auth.js                   # JWT + Autorisation par rôle
│   ├── models/
│   │   ├── Utilisateur.js            # Classe de base
│   │   ├── Etudiant.js               # Hérite de Utilisateur
│   │   ├── Administrateur.js         # Hérite de Utilisateur
│   │   ├── Restaurant.js
│   │   ├── Menu.js
│   │   ├── Reservation.js
│   │   ├── Paiement.js
│   │   ├── Notification.js
│   │   └── QRCode.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── restaurant.routes.js
│   │   ├── menu.routes.js
│   │   ├── reservation.routes.js
│   │   ├── paiement.routes.js
│   │   ├── notification.routes.js
│   │   ├── qrcode.routes.js
│   │   └── utilisateur.routes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                     # Point d'entrée
│
└── frontend/                         # React (Mobile-first)
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── auth/
    │   │   │   └── LoginPage.js      # Page de connexion
    │   │   ├── common/
    │   │   │   ├── Header.js         # En-tête avec notifications
    │   │   │   └── TabBar.js         # Barre de navigation
    │   │   ├── student/
    │   │   │   ├── HomeTab.js        # Accueil étudiant
    │   │   │   ├── RestaurantsTab.js # Liste restaurants
    │   │   │   ├── RestaurantDetail.js # Détail + Menus + Réservation
    │   │   │   ├── ReservationsTab.js  # Historique + QR Code modal
    │   │   │   ├── NotificationsTab.js # Notifications
    │   │   │   └── ProfileTab.js     # Profil utilisateur
    │   │   └── admin/
    │   │       └── AdminDashboard.js # Dashboard admin complet
    │   ├── context/
    │   │   └── AuthContext.js        # Gestion auth globale (JWT)
    │   ├── services/
    │   │   └── api.js                # Axios + tous les services API
    │   ├── styles/
    │   │   └── global.css            # Styles globaux
    │   ├── App.js                    # Composant principal + routing
    │   └── index.js                  # Point d'entrée React
    └── package.json
```

---

## 📊 Correspondance Diagramme de Classes → Code

| Classe UML         | Backend (Model)           | Frontend (Component)         |
|--------------------|---------------------------|------------------------------|
| `Utilisateur`      | `models/Utilisateur.js`   | `AuthContext.js`             |
| `Etudiant`         | `models/Etudiant.js`      | `ProfileTab.js`, `HomeTab.js`|
| `Administrateur`   | `models/Administrateur.js`| `AdminDashboard.js`          |
| `Restaurant`       | `models/Restaurant.js`    | `RestaurantsTab.js`          |
| `Menu`             | `models/Menu.js`          | `RestaurantDetail.js`        |
| `Reservation`      | `models/Reservation.js`   | `ReservationsTab.js`         |
| `Paiement`         | `models/Paiement.js`      | `RestaurantDetail.js` (modal)|
| `Notification`     | `models/Notification.js`  | `NotificationsTab.js`        |
| `QRCode`           | `models/QRCode.js`        | `ReservationsTab.js` (modal) |

### Relations implémentées :
- `Utilisateur <|-- Etudiant` → Mongoose discriminator (héritage)
- `Utilisateur <|-- Administrateur` → Mongoose discriminator
- `Etudiant "1" --> "0..*" Reservation` → `etudiantId` dans Reservation
- `Restaurant "1" --> "1..*" Menu` → `restaurantId` dans Menu
- `Reservation "1" --> "1" Menu` → `menuId` dans Reservation
- `Reservation "1" --> "1" Paiement` → `reservationId` dans Paiement
- `Reservation "1" --> "1" QRCode` → `reservationId` dans QRCode
- `Reservation "1" --> "0..*" Notification` → `reservationId` dans Notification
- `Etudiant "1" --> "0..*" Notification` → `etudiantId` dans Notification
- `Administrateur "1" --> "0..*" Restaurant` → `gerantId` dans Restaurant

---

## 🚀 Installation et Lancement

### Prérequis
- **Node.js** v18+
- **MongoDB** (local ou MongoDB Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env        # Configurer les variables
npm install
npm run seed                 # Insérer les données de test
npm run dev                  # Démarrer en mode développement
```

Le serveur démarre sur `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm start                    # Démarrer React
```

L'application s'ouvre sur `http://localhost:3000`

---

## 🔑 Comptes de test

| Rôle          | Email             | Mot de passe | Détails                |
|---------------|-------------------|--------------|------------------------|
| Admin         | admin@univ.ma     | admin123     | Accès tableau de bord  |
| Étudiant      | youssef@univ.ma   | 1234         | Boursier (-50%)        |
| Étudiante     | sara@univ.ma      | 1234         | Non boursière          |
| Étudiant      | amine@univ.ma     | 1234         | Boursier (-50%)        |

---

## 📡 Endpoints API

### Auth
| Méthode | Route              | Description           | Accès     |
|---------|--------------------|-----------------------|-----------|
| POST    | /api/auth/connexion    | Se connecter          | Public    |
| POST    | /api/auth/inscription  | S'inscrire            | Public    |
| GET     | /api/auth/profil       | Voir son profil       | Connecté  |
| PUT     | /api/auth/profil       | Modifier son profil   | Connecté  |

### Restaurants
| Méthode | Route                         | Description               | Accès  |
|---------|-------------------------------|---------------------------|--------|
| GET     | /api/restaurants              | Lister tous                | Public |
| GET     | /api/restaurants/:id          | Détail restaurant          | Public |
| GET     | /api/restaurants/:id/menus    | Menus d'un restaurant      | Public |
| POST    | /api/restaurants              | Créer un restaurant        | Admin  |
| PUT     | /api/restaurants/:id          | Modifier                   | Admin  |
| PATCH   | /api/restaurants/:id/toggle   | Ouvrir/Fermer              | Admin  |
| DELETE  | /api/restaurants/:id          | Supprimer                  | Admin  |

### Menus
| Méthode | Route            | Description    | Accès     |
|---------|------------------|----------------|-----------|
| GET     | /api/menus       | Lister tous    | Public    |
| GET     | /api/menus/:id   | Détail         | Public    |
| POST    | /api/menus       | Créer          | Admin     |
| PUT     | /api/menus/:id   | Modifier       | Admin     |
| DELETE  | /api/menus/:id   | Supprimer      | Admin     |

### Réservations
| Méthode | Route                              | Description            | Accès     |
|---------|------------------------------------|------------------------|-----------|
| POST    | /api/reservations                  | Créer une réservation  | Étudiant  |
| GET     | /api/reservations/mes-reservations | Mon historique         | Étudiant  |
| GET     | /api/reservations/:id              | Détail                 | Connecté  |
| PUT     | /api/reservations/:id              | Modifier               | Connecté  |
| PATCH   | /api/reservations/:id/annuler      | Annuler                | Connecté  |
| GET     | /api/reservations                  | Toutes (admin)         | Admin     |
| GET     | /api/reservations/admin/stats      | Statistiques           | Admin     |
| PATCH   | /api/reservations/:id/valider      | Valider                | Admin     |

### Paiements
| Méthode | Route                          | Description     | Accès     |
|---------|--------------------------------|-----------------|-----------|
| GET     | /api/paiements/mes-paiements   | Mes paiements   | Étudiant  |
| GET     | /api/paiements/:id/recu        | Générer reçu    | Connecté  |
| GET     | /api/paiements                 | Tous (admin)    | Admin     |
| PATCH   | /api/paiements/:id/rembourser  | Rembourser      | Admin     |

### Notifications
| Méthode | Route                                 | Description         | Accès     |
|---------|---------------------------------------|---------------------|-----------|
| GET     | /api/notifications/mes-notifications  | Mes notifications   | Connecté  |
| GET     | /api/notifications/non-lues/count     | Compteur non lues   | Connecté  |
| PATCH   | /api/notifications/:id/lue            | Marquer comme lue   | Connecté  |
| PATCH   | /api/notifications/tout-lire          | Tout marquer lue    | Connecté  |
| POST    | /api/notifications                    | Envoyer (admin)     | Admin     |

### QR Codes
| Méthode | Route                                  | Description   | Accès     |
|---------|----------------------------------------|---------------|-----------|
| GET     | /api/qrcodes/reservation/:reservationId| Obtenir QR    | Connecté  |
| GET     | /api/qrcodes/valider/:code             | Valider QR    | Connecté  |
| PATCH   | /api/qrcodes/scanner/:code             | Scanner QR    | Admin     |

---

## 🛠️ Technologies

**Backend :** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
**Frontend :** React 18, Axios, React Router, react-icons, qrcode.react
**Design :** CSS custom (mobile-first, dark theme, Playfair Display + DM Sans)
