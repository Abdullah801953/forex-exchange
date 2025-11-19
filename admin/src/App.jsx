import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Signup from './components/Signup';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';


function App() {
  return (
    <Router>
      <div className="App">
        <AppContent />
      </div>
    </Router>
  );
}


const AppContent = () => {
  const [currentForm, setCurrentForm] = useState('login');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      setCurrentForm('dashboard');
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setCurrentForm('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentForm('login');
  };

  
  if (currentForm === 'dashboard' && user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div>
      {currentForm === 'signup' ? (
        <Signup 
          switchToLogin={() => setCurrentForm('login')} 
        />
      ) : (
        <Login 
          switchToSignup={() => setCurrentForm('signup')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
};

export default App;