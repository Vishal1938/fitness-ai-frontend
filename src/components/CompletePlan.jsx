// src/components/CompletePlan.jsx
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
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { EmojiEvents, Download, ExpandMore } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fitnessAPI } from '../services/api';

function CompletePlan() {
  const [formData, setFormData] = useState({
    goal: '',
    experience: '',
    daysPerWeek: '',
    targetCalories: '',
    dietaryPreference: '',
    age: '',
    gender: '',
    currentWeight: '',
    targetWeight: '',
    height: '',
  });
  const [completePlan, setCompletePlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const requiredFields = ['goal', 'experience', 'daysPerWeek', 'targetCalories', 'dietaryPreference'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setCompletePlan(null);

    try {
      const response = await fitnessAPI.generateCompletePlan(formData);
      setCompletePlan(response);
      toast.success('Complete fitness plan generated successfully!');
    } catch (error) {
      console.error('Error generating complete plan:', error);
      toast.error('Failed to generate complete plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!completePlan) {
      toast.error('No plan to download');
      return;
    }

    setLoading(true);
    try {
      const fileName = `complete_fitness_plan_${formData.goal.replace(/\s+/g, '_')}`;
      await fitnessAPI.generateCompletePlanPDF(formData, fileName);
      toast.success('PDF generated! Check your fitness-plans folder.');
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
      targetCalories: '',
      dietaryPreference: '',
      age: '',
      gender: '',
      currentWeight: '',
      targetWeight: '',
      height: '',
    });
    setCompletePlan(null);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <EmojiEvents sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Complete Fitness Plan
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Generate a comprehensive fitness plan including workout schedule, meal plan, and supplement
        recommendations - all in one!
      </Alert>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Your Information
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Required Fields */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Fitness Goal *</InputLabel>
                <Select
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  label="Fitness Goal *"
                >
                  <MenuItem value="muscle gain">Muscle Gain</MenuItem>
                  <MenuItem value="fat loss">Fat Loss</MenuItem>
                  <MenuItem value="strength training">Strength Training</MenuItem>
                  <MenuItem value="endurance">Endurance</MenuItem>
                  <MenuItem value="general fitness">General Fitness</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Experience Level *</InputLabel>
                <Select
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  label="Experience Level *"
                >
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Days Per Week *</InputLabel>
                <Select
                  name="daysPerWeek"
                  value={formData.daysPerWeek}
                  onChange={handleChange}
                  label="Days Per Week *"
                >
                  <MenuItem value="3">3 Days</MenuItem>
                  <MenuItem value="4">4 Days</MenuItem>
                  <MenuItem value="5">5 Days</MenuItem>
                  <MenuItem value="6">6 Days</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Target Calories *"
                name="targetCalories"
                type="number"
                value={formData.targetCalories}
                onChange={handleChange}
                required
                inputProps={{ min: 1000, max: 5000 }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Diet Preference *</InputLabel>
                <Select
                  name="dietaryPreference"
                  value={formData.dietaryPreference}
                  onChange={handleChange}
                  label="Diet Preference *"
                >
                  <MenuItem value="balanced">Balanced</MenuItem>
                  <MenuItem value="vegetarian">Vegetarian</MenuItem>
                  <MenuItem value="vegan">Vegan</MenuItem>
                  <MenuItem value="keto">Keto</MenuItem>
                  <MenuItem value="paleo">Paleo</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Optional Fields */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2, mb: 1 }}>
                Optional Information (for better personalization)
              </Typography>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                inputProps={{ min: 10, max: 100 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  label="Gender"
                >
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label="Current Weight"
                name="currentWeight"
                value={formData.currentWeight}
                onChange={handleChange}
                placeholder="e.g., 70kg"
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label="Target Weight"
                name="targetWeight"
                value={formData.targetWeight}
                onChange={handleChange}
                placeholder="e.g., 75kg"
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label="Height"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder="e.g., 175cm"
              />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <EmojiEvents />}
              fullWidth
            >
              {loading ? 'Generating Complete Plan...' : 'Generate Complete Plan'}
            </Button>
            <Button variant="outlined" onClick={handleReset} disabled={loading}>
              Reset
            </Button>
          </Box>
        </Box>
      </Paper>

      {completePlan && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Your Complete Fitness Plan
            </Typography>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleDownloadPDF}
              disabled={loading}
            >
              Download PDF
            </Button>
          </Box>
          <Divider sx={{ mb: 2 }} />

          {/* Display sections in accordions */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight="bold">💪 Workout Plan</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                sx={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  backgroundColor: '#f5f5f5',
                  p: 2,
                  borderRadius: 1,
                  maxHeight: '400px',
                  overflowY: 'auto',
                }}
              >
                <Typography variant="body2">
                  {completePlan.workoutPlan || completePlan}
                </Typography>
              </Box>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight="bold">🍽️ Meal Plan</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                sx={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  backgroundColor: '#f5f5f5',
                  p: 2,
                  borderRadius: 1,
                  maxHeight: '400px',
                  overflowY: 'auto',
                }}
              >
                <Typography variant="body2">
                  {completePlan.mealPlan || 'See complete plan above'}
                </Typography>
              </Box>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight="bold">💊 Supplement Recommendations</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                sx={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  backgroundColor: '#f5f5f5',
                  p: 2,
                  borderRadius: 1,
                  maxHeight: '400px',
                  overflowY: 'auto',
                }}
              >
                <Typography variant="body2">
                  {completePlan.supplementRecommendations || 'See complete plan above'}
                </Typography>
              </Box>
            </AccordionDetails>
          </Accordion>
        </Paper>
      )}

      {!completePlan && !loading && (
        <Alert severity="info">
          Fill in the form above to generate your complete fitness plan. This will include a workout
          schedule, meal plan, and supplement recommendations tailored to your goals.
        </Alert>
      )}
    </Container>
  );
}

export default CompletePlan;