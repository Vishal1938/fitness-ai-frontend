// src/components/Navigation.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Avatar,
  Divider,
} from '@mui/material';
import {
  FitnessCenter,
  QuestionAnswer,
  Restaurant,
  CalendarMonth,
  Dashboard,
  AccountCircle,
  Logout,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    onLogout();
    toast.info('Logged out successfully');
    navigate('/auth');
  };

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.username) {
      return user.username[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <AppBar position="fixed">
      <Toolbar>
        <FitnessCenter sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 0, mr: 4 }}>
          Fitness Tracker
        </Typography>

        <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
          <Button
            color="inherit"
            component={Link}
            to="/"
            startIcon={<Dashboard />}
          >
            Home
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/ask"
            startIcon={<QuestionAnswer />}
          >
            Ask Question
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/workout-plan"
            startIcon={<FitnessCenter />}
          >
            Workout
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/meal-plan"
            startIcon={<Restaurant />}
          >
            Meal Plan
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/complete-plan"
            startIcon={<CalendarMonth />}
          >
            Complete Plan
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/scheduler"
            startIcon={<CalendarMonth />}
          >
            Scheduler
          </Button>
        </Box>

        {/* User Menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2">
            {user?.firstName || user?.username || 'User'}
          </Typography>
          <IconButton
            onClick={handleMenuOpen}
            size="small"
            sx={{ ml: 1 }}
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              {getInitials()}
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem disabled>
            <Box>
              <Typography variant="body2" fontWeight="bold">
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleMenuClose}>
            <AccountCircle sx={{ mr: 1 }} />
            Profile
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <Logout sx={{ mr: 1 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default Navigation;