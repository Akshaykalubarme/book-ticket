import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import BusList from './components/BusList';
import BusDetails from './components/BusDetails';
import AuthPage from './components/AuthPage';

import { useAppContext } from './context/AppContext';

const AppContent = () => {
  const { user } = useAppContext();

  if (!user) {
    return (
      <Layout>
        <AuthPage />
      </Layout>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<BusList />} />
        <Route path="/bus/:id" element={<BusDetails />} />
        <Route path="*" element={<BusList />} />
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}

export default App;
