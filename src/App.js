// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navigation from './components/Navigation';
import Home from './components/Home';
import AskQuestion from './components/AskQuestion';
import WorkoutPlan from './components/WorkoutPlan';
import MealPlan from './components/MealPlan';
import CompletePlan from './components/CompletePlan';
import Scheduler from './components/Scheduler';
import AuthPage from './components/AuthPage';
import PersonalizedPlan from './components/PersonalizedPlan';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
});

// Protected Route Component
const ProtectedRoute = ({ children, isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  return children;
};

// Public Route Component
const PublicRoute = ({ children, isAuthenticated }) => {
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppContent />
      </Router>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </ThemeProvider>
  );
}

// Separate component that uses Router context
function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on app load
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  // Handle login
  const handleLogin = (token, userData) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    setIsAuthenticated(false);
    setUser(null);
  };

  // Show loading state
  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '100vh' 
        }}
      >
        <div>Loading...</div>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {isAuthenticated && <Navigation user={user} onLogout={handleLogout} />}
      
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: 3, 
          mt: isAuthenticated ? 8 : 0 
        }}
      >
        <Routes>
          {/* Public Route - Auth Page */}
          <Route 
            path="/auth" 
            element={
              <PublicRoute isAuthenticated={isAuthenticated}>
                <AuthPage onLogin={handleLogin} />
              </PublicRoute>
            } 
          />

          {/* Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <Home user={user} />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/ask" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <AskQuestion />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/workout-plan" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <WorkoutPlan />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/meal-plan" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <MealPlan />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/complete-plan" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <CompletePlan />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/scheduler" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <Scheduler />
              </ProtectedRoute>
            } 
          />

          <Route 
              path="/personalized-plan" 
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                <PersonalizedPlan />
                </ProtectedRoute>
              } 
          />

          {/* Catch all - redirect to home or auth */}
          <Route 
            path="*" 
            element={
              <Navigate to={isAuthenticated ? "/" : "/auth"} replace />
            } 
          />
        </Routes>
      </Box>
    </Box>
  );
}

export default App;