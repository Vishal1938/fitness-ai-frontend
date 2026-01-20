// src/components/MealPlan.jsx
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
import { Restaurant, Download } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fitnessAPI } from '../services/api';

function MealPlan() {
  const [formData, setFormData] = useState({
    goal: '',
    calories: '',
    dietaryPreference: '',
  });
  const [mealPlan, setMealPlan] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.goal || !formData.calories || !formData.dietaryPreference) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setMealPlan('');

    try {
      const response = await fitnessAPI.generateMealPlan(formData);
      setMealPlan(response);
      toast.success('Meal plan generated successfully!');
    } catch (error) {
      console.error('Error generating meal plan:', error);
      toast.error('Failed to generate meal plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!mealPlan) {
      toast.error('No meal plan to download');
      return;
    }

    setLoading(true);
    try {
      const fileName = `meal_plan_${formData.dietaryPreference.replace(/\s+/g, '_')}`;
      await fitnessAPI.generateMealPlanPDF(formData, fileName);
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
      calories: '',
      dietaryPreference: '',
    });
    setMealPlan('');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Restaurant sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Meal Plan Generator
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Tell us about your nutrition goals
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Nutrition Goal</InputLabel>
            <Select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              label="Nutrition Goal"
              required
            >
              <MenuItem value="muscle gain">Muscle Gain</MenuItem>
              <MenuItem value="fat loss">Fat Loss</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
              <MenuItem value="performance">Performance</MenuItem>
              <MenuItem value="healthy eating">Healthy Eating</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Target Daily Calories"
            name="calories"
            type="number"
            value={formData.calories}
            onChange={handleChange}
            required
            sx={{ mb: 2 }}
            helperText="Enter your target daily calorie intake"
            inputProps={{ min: 1000, max: 5000, step: 100 }}
          />

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Dietary Preference</InputLabel>
            <Select
              name="dietaryPreference"
              value={formData.dietaryPreference}
              onChange={handleChange}
              label="Dietary Preference"
              required
            >
              <MenuItem value="balanced">Balanced (All Foods)</MenuItem>
              <MenuItem value="vegetarian">Vegetarian</MenuItem>
              <MenuItem value="vegan">Vegan</MenuItem>
              <MenuItem value="keto">Keto (Low Carb)</MenuItem>
              <MenuItem value="paleo">Paleo</MenuItem>
              <MenuItem value="mediterranean">Mediterranean</MenuItem>
              <MenuItem value="high protein">High Protein</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Restaurant />}
              fullWidth
            >
              {loading ? 'Generating...' : 'Generate Meal Plan'}
            </Button>
            <Button variant="outlined" onClick={handleReset} disabled={loading}>
              Reset
            </Button>
          </Box>
        </Box>
      </Paper>

      {mealPlan && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Your Meal Plan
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
            <Typography variant="body2">{mealPlan}</Typography>
          </Box>
        </Paper>
      )}

      {!mealPlan && !loading && (
        <Alert severity="info">
          Fill in the form above to generate your personalized meal plan. Our AI will create a
          detailed nutrition plan with meals, macros, and portion sizes.
        </Alert>
      )}
    </Container>
  );
}

export default MealPlan;