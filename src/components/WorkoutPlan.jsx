// src/components/WorkoutPlan.jsx
import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert,
} from '@mui/material';
import { FitnessCenter, Download } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fitnessAPI } from '../services/api';

function WorkoutPlan() {
  const [formData, setFormData] = useState({
    goal: '',
    experience: '',
    daysPerWeek: '',
  });
  const [workoutPlan, setWorkoutPlan] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.goal || !formData.experience || !formData.daysPerWeek) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setWorkoutPlan('');

    try {
      const response = await fitnessAPI.generateWorkoutPlan(formData);
      setWorkoutPlan(response);
      toast.success('Workout plan generated successfully!');
    } catch (error) {
      console.error('Error generating workout plan:', error);
      toast.error('Failed to generate workout plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!workoutPlan) {
      toast.error('No workout plan to download');
      return;
    }

    setLoading(true);
    try {
      const fileName = `workout_plan_${formData.goal.replace(/\s+/g, '_')}`;
      await fitnessAPI.generateWorkoutPlanPDF(formData, fileName);
      toast.success('PDF downloaded! Check your fitness-plans folder.');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      goal: '',
      experience: '',
      daysPerWeek: '',
    });
    setWorkoutPlan('');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <FitnessCenter sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Workout Plan Generator
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Tell us about your fitness goals
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Fitness Goal</InputLabel>
            <Select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              label="Fitness Goal"
              required
            >
              <MenuItem value="muscle gain">Muscle Gain</MenuItem>
              <MenuItem value="fat loss">Fat Loss</MenuItem>
              <MenuItem value="strength training">Strength Training</MenuItem>
              <MenuItem value="endurance">Endurance</MenuItem>
              <MenuItem value="general fitness">General Fitness</MenuItem>
              <MenuItem value="athletic performance">Athletic Performance</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Experience Level</InputLabel>
            <Select
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              label="Experience Level"
              required
            >
              <MenuItem value="beginner">Beginner (0-1 year)</MenuItem>
              <MenuItem value="intermediate">Intermediate (1-3 years)</MenuItem>
              <MenuItem value="advanced">Advanced (3+ years)</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Days Per Week</InputLabel>
            <Select
              name="daysPerWeek"
              value={formData.daysPerWeek}
              onChange={handleChange}
              label="Days Per Week"
              required
            >
              <MenuItem value="3">3 Days</MenuItem>
              <MenuItem value="4">4 Days</MenuItem>
              <MenuItem value="5">5 Days</MenuItem>
              <MenuItem value="6">6 Days</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <FitnessCenter />}
              fullWidth
            >
              {loading ? 'Generating...' : 'Generate Workout Plan'}
            </Button>
            <Button variant="outlined" onClick={handleReset} disabled={loading}>
              Reset
            </Button>
          </Box>
        </Box>
      </Paper>

      {workoutPlan && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Your Workout Plan
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleDownloadPDF}
              disabled={loading}
            >
              Download PDF
            </Button>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Box
            sx={{
              whiteSpace: 'pre-wrap',
              fontFamily: 'monospace',
              backgroundColor: '#f5f5f5',
              p: 2,
              borderRadius: 1,
              maxHeight: '600px',
              overflowY: 'auto',
            }}
          >
            <Typography variant="body2">{workoutPlan}</Typography>
          </Box>
        </Paper>
      )}

      {!workoutPlan && !loading && (
        <Alert severity="info">
          Fill in the form above to generate your personalized workout plan. Our AI will create a
          comprehensive training program based on your goals and experience level.
        </Alert>
      )}
    </Container>
  );
}

export default WorkoutPlan;