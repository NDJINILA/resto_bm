import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { notificationService } from './services/api';

// Components
import LoginPage from './components/auth/LoginPage';
import Header from './components/common/Header';
import TabBar from './components/common/TabBar';
import HomeTab from './components/student/HomeTab';
import RestaurantsTab from './components/student/RestaurantsTab';
import RestaurantDetail from './components/student/RestaurantDetail';
import ReservationsTab from './components/student/ReservationsTab';
import NotificationsTab from './components/student/NotificationsTab';
import ProfileTab from './components/student/ProfileTab';
import AdminDashboard from './components/admin/AdminDashboard';

const App = () => {
  const { utilisateur, loading, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showQRForId, setShowQRForId] = useState(null);

  // Charger le compteur de notifications non lues
  const loadUnreadCount = useCallback(async () => {
    if (!utilisateur || isAdmin) return;
    try {
      const res = await notificationService.countNonLues();
      setUnreadCount(res.data.data.count);
    } catch (err) {
      console.error(err);
    }
  }, [utilisateur, isAdmin]);

  useEffect(() => {
    loadUnreadCount();
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [loadUnreadCount]);

  // Navigation handlers
  const handleTabChange = (tab, data) => {
    if (tab === 'restaurant-detail' && data) {
      setSelectedRestaurant(data);
    }
    setActiveTab(tab);
  };

  const handleSelectRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setActiveTab('restaurant-detail');
  };

  const handleReservationSuccess = () => {
    setActiveTab('reservations');
    loadUnreadCount();
  };

  const handleShowQR = (reservationId) => {
    setShowQRForId(reservationId);
    setActiveTab('reservations');
  };

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', color: 'var(--accent)',
        fontFamily: "'Playfair Display', serif", fontSize: 24,
      }}>
        Resto<span style={{ color: 'var(--text)' }}>U</span>
      </div>
    );
  }

  // Not authenticated → Login
  if (!utilisateur) {
    return <LoginPage />;
  }

  // Admin view
  if (isAdmin) {
    return (
      <div className="app-container">
        <Header />
        <AdminDashboard />
      </div>
    );
  }

  // Student view — render active tab
  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab onTabChange={handleTabChange} onShowQR={handleShowQR} />;
      case 'restaurants':
        return <RestaurantsTab onSelectRestaurant={handleSelectRestaurant} />;
      case 'restaurant-detail':
        return (
          <RestaurantDetail
            restaurant={selectedRestaurant}
            onBack={() => setActiveTab('restaurants')}
            onReservationSuccess={handleReservationSuccess}
          />
        );
      case 'reservations':
        return (
          <ReservationsTab
            showQRForId={showQRForId}
            onClearQR={() => setShowQRForId(null)}
          />
        );
      case 'notifications':
        return <NotificationsTab onCountUpdate={loadUnreadCount} />;
      case 'profile':
        return <ProfileTab />;
      default:
        return <HomeTab onTabChange={handleTabChange} onShowQR={handleShowQR} />;
    }
  };

  return (
    <div className="app-container">
      <Header
        onNotifClick={() => setActiveTab('notifications')}
        onProfileClick={() => setActiveTab('profile')}
        unreadCount={unreadCount}
      />
      {renderTab()}
      <TabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unreadCount={unreadCount}
      />
    </div>
  );
};

export default App;
