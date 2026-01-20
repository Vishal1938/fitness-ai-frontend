import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  Chip,
  LinearProgress,
  Alert,
  CircularProgress,
  FormHelperText,
} from '@mui/material';
import {
  FitnessCenter,
  Restaurant,
  TrendingUp,
  CheckCircle,
  PlayArrow,
  Person,
  FitnessCenter as GymIcon,
} from '@mui/icons-material';

function PersonalizedPlan() {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [currentDay, setCurrentDay] = useState(1);
  const [journeyData, setJourneyData] = useState(null);
  const [todaysPlan, setTodaysPlan] = useState(null);
  const [userId, setUserId] = useState(null);

  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    currentWeight: '',
    targetWeight: '',
    height: '',
    fitnessGoal: '',
    experienceLevel: '',
    dietaryPreference: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const steps = ['Profile Setup', 'Review Profile', 'Your Fitness Journey'];

  // FIX 1: Extract userId first, then load profile
  useEffect(() => {
    const initializeUser = async () => {
      setLoading(true);
      
      try {
        // Get logged-in user data
        const userData = localStorage.getItem('userData');
        if (!userData) {
          console.log('No user data found in localStorage');
          setLoading(false);
          return;
        }

        const user = JSON.parse(userData);
        const userIdValue = user.id || user._id;
        
        if (!userIdValue) {
          console.error('No user ID found in userData');
          setLoading(false);
          return;
        }

        // Set userId first
        setUserId(userIdValue);
        
        // Now load profile with the correct userId
        await loadUserProfile(userIdValue);
        
      } catch (error) {
        console.error('Error initializing user:', error);
      }
      
      setLoading(false);
    };

    initializeUser();
  }, []); // Run only once on mount

  // FIX 2: Accept userId as parameter instead of using state
  const loadUserProfile = async (userIdParam) => {
    try {
      const authToken = localStorage.getItem('authToken');
      if (!authToken) {
        console.error('No auth token found');
        return;
      }

      // Fetch user profile from backend
      const response = await fetch(`http://localhost:8060/api/auth/user/${userIdParam}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user: ${response.status}`);
      }

      const userData = await response.json();
      console.log('Loaded user data:', userData);
      
      // Check if user has filled fitness profile fields
      if (userData.age && userData.gender && userData.fitnessGoal) {
        const profileData = {
          age: userData.age,
          gender: userData.gender,
          currentWeight: userData.currentWeight,
          targetWeight: userData.targetWeight,
          height: userData.height,
          fitnessGoal: userData.fitnessGoal,
          experienceLevel: userData.experienceLevel,
          dietaryPreference: userData.dietaryPreference,
        };
        
        setUserProfile(profileData);
        setFormData(profileData);
        
        // Check if journey already exists
        await loadJourneyData();
        
        // If journey exists, go to step 2, otherwise go to step 1 (review profile)
        const journeyExists = await checkJourneyExists();
        if (journeyExists) {
          setActiveStep(2);
        } else {
          setActiveStep(1);
        }
      } else {
        // User hasn't filled fitness profile yet
        console.log('User profile incomplete, staying on step 0');
        setActiveStep(0);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setActiveStep(0); // Fallback to profile setup
    }
  };

  const checkJourneyExists = async () => {
    try {
      const result = await window.storage.get('fitness-journey', false);
      return result && result.value;
    } catch (error) {
      return false;
    }
  };

  const loadJourneyData = async () => {
    try {
      const result = await window.storage.get('fitness-journey', false);
      if (result && result.value) {
        const journey = JSON.parse(result.value);
        setJourneyData(journey);
        setCurrentDay(journey.currentDay || 1);
        setTodaysPlan(journey.days[journey.currentDay - 1]);
      }
    } catch (error) {
      console.log('No journey data found');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.age || formData.age < 13 || formData.age > 100) {
      errors.age = 'Please enter a valid age (13-100)';
    }
    if (!formData.gender) errors.gender = 'Please select your gender';
    if (!formData.currentWeight || formData.currentWeight <= 0) {
      errors.currentWeight = 'Please enter a valid current weight';
    }
    if (!formData.targetWeight || formData.targetWeight <= 0) {
      errors.targetWeight = 'Please enter a valid target weight';
    }
    if (!formData.height || formData.height <= 0) {
      errors.height = 'Please enter a valid height';
    }
    if (!formData.fitnessGoal) errors.fitnessGoal = 'Please select your fitness goal';
    if (!formData.experienceLevel) errors.experienceLevel = 'Please select your experience level';
    if (!formData.dietaryPreference) errors.dietaryPreference = 'Please select your dietary preference';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitProfile = async () => {
    if (!validateForm()) return;

    // FIX 3: Check userId before making request
    if (!userId) {
      alert('User session expired. Please log in again.');
      return;
    }

    setLoading(true);
    
    try {
      const authToken = localStorage.getItem('authToken');
      
      // Save fitness profile to backend by updating user
      const response = await fetch(`http://localhost:8060/api/auth/user/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          age: parseInt(formData.age),
          gender: formData.gender,
          currentWeight: parseFloat(formData.currentWeight),
          targetWeight: parseFloat(formData.targetWeight),
          height: parseFloat(formData.height),
          fitnessGoal: formData.fitnessGoal,
          experienceLevel: formData.experienceLevel,
          dietaryPreference: formData.dietaryPreference
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save fitness profile');
      }

      const updatedUser = await response.json();
      
      // Update local storage with new user data
      localStorage.setItem('userData', JSON.stringify(updatedUser));
      
      setUserProfile(formData);
      setActiveStep(1); // Move to review profile step
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save your profile. Please try again.');
    }
    
    setLoading(false);
  };

  const handleCreateFirstDayPlan = async () => {
    if (!userId) {
      alert('User session expired. Please log in again.');
      return;
    }

    setGenerating(true);
    
    try {
      const authToken = localStorage.getItem('authToken');
      
      // Call backend API to generate first day plan
      const response = await fetch(`http://localhost:8060/api/fitness/user-complete-plan/${userId}/generate-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          userId: userId,
          age: formData.age,
          gender: formData.gender,
          currentWeight: formData.currentWeight,
          targetWeight: formData.targetWeight,
          height: formData.height,
          fitnessGoal: formData.fitnessGoal,
          experienceLevel: formData.experienceLevel,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate fitness plan');
      }

      const planData = await response.json();
      console.log('Generated plan:', planData);
      
      // For now, create a dummy journey structure
      const dummyJourney = {
        currentDay: 1,
        totalDays: 7,
        overview: {
          weeklyGoal: "Build strength and improve endurance",
          estimatedProgress: "Expected to see initial improvements in energy and strength"
        },
        days: [
          {
            day: 1,
            workout: {
              title: "Full Body Strength Training",
              duration: "45 minutes",
              exercises: [
                "Warm-up: 5 min light cardio",
                "Squats: 3 sets x 12 reps",
                "Push-ups: 3 sets x 10 reps",
                "Dumbbell Rows: 3 sets x 12 reps",
                "Plank: 3 sets x 30 seconds"
              ],
              notes: "Focus on proper form. Take 60-90 second rest between sets."
            },
            meal: {
              breakfast: "Oatmeal with berries and almonds (350 cal)",
              lunch: "Grilled chicken salad with quinoa (450 cal)",
              dinner: "Baked salmon with sweet potato and broccoli (500 cal)",
              snacks: "Greek yogurt, apple, protein shake",
              totalCalories: "1800 cal",
              macros: "Protein: 120g | Carbs: 180g | Fats: 60g"
            },
            tips: "Stay hydrated! Aim for at least 8 glasses of water today."
          }
        ]
      };
      
      await window.storage.set('fitness-journey', JSON.stringify(dummyJourney), false);
      
      setJourneyData(dummyJourney);
      setCurrentDay(1);
      setTodaysPlan(dummyJourney.days[0]);
      setActiveStep(2); // Move to journey step
      
    } catch (error) {
      console.error('Error generating plan:', error);
      alert('Failed to generate your fitness plan. Please try again.');
    }
    
    setGenerating(false);
  };

  const markDayComplete = async () => {
    if (!journeyData || currentDay >= journeyData.totalDays) return;
    
    const nextDay = currentDay + 1;
    const updatedJourney = {
      ...journeyData,
      currentDay: nextDay
    };
    
    try {
      await window.storage.set('fitness-journey', JSON.stringify(updatedJourney), false);
      setJourneyData(updatedJourney);
      setCurrentDay(nextDay);
      setTodaysPlan(updatedJourney.days[nextDay - 1]);
    } catch (error) {
      console.error('Error updating day:', error);
    }
  };

  const resetJourney = async () => {
    if (!window.confirm('Are you sure you want to start a new journey? This will reset your progress.')) {
      return;
    }

    if (!userId) {
      alert('User session expired. Please log in again.');
      return;
    }

    try {
      await window.storage.delete('fitness-journey', false);
      
      const authToken = localStorage.getItem('authToken');
      
      // Reset the fitness profile fields in the backend
      await fetch(`http://localhost:8060/api/auth/user/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          age: null,
          gender: null,
          currentWeight: null,
          targetWeight: null,
          height: null,
          fitnessGoal: null,
          experienceLevel: null,
          dietaryPreference: null,
        }),
      });
      
      setJourneyData(null);
      setUserProfile(null);
      setActiveStep(0);
      setCurrentDay(1);
      setFormData({
        age: '',
        gender: '',
        currentWeight: '',
        targetWeight: '',
        height: '',
        fitnessGoal: '',
        experienceLevel: '',
        dietaryPreference: '',
      });
    } catch (error) {
      console.error('Error resetting journey:', error);
      alert('Failed to reset journey. Please try again.');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          🎯 Personalized Fitness Journey
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your custom fitness plan tailored to your goals and experience
        </Typography>
      </Box>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Step 0: Profile Setup Form */}
      {activeStep === 0 && (
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
              Tell us about yourself
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleInputChange}
                  error={!!formErrors.age}
                  helperText={formErrors.age}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!formErrors.gender} required>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    label="Gender"
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                  {formErrors.gender && <FormHelperText>{formErrors.gender}</FormHelperText>}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Current Weight (kg)"
                  name="currentWeight"
                  type="number"
                  value={formData.currentWeight}
                  onChange={handleInputChange}
                  error={!!formErrors.currentWeight}
                  helperText={formErrors.currentWeight}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Target Weight (kg)"
                  name="targetWeight"
                  type="number"
                  value={formData.targetWeight}
                  onChange={handleInputChange}
                  error={!!formErrors.targetWeight}
                  helperText={formErrors.targetWeight}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Height (cm)"
                  name="height"
                  type="number"
                  value={formData.height}
                  onChange={handleInputChange}
                  error={!!formErrors.height}
                  helperText={formErrors.height}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!formErrors.fitnessGoal} required>
                  <InputLabel>Fitness Goal</InputLabel>
                  <Select
                    name="fitnessGoal"
                    value={formData.fitnessGoal}
                    onChange={handleInputChange}
                    label="Fitness Goal"
                  >
                    <MenuItem value="Weight Loss">Weight Loss</MenuItem>
                    <MenuItem value="Muscle Gain">Muscle Gain</MenuItem>
                    <MenuItem value="Maintenance">Maintenance</MenuItem>
                    <MenuItem value="Athletic Performance">Athletic Performance</MenuItem>
                    <MenuItem value="General Fitness">General Fitness</MenuItem>
                  </Select>
                  {formErrors.fitnessGoal && <FormHelperText>{formErrors.fitnessGoal}</FormHelperText>}
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth error={!!formErrors.experienceLevel} required>
                  <InputLabel>Experience Level</InputLabel>
                  <Select
                    name="experienceLevel"
                    value={formData.experienceLevel}
                    onChange={handleInputChange}
                    label="Experience Level"
                  >
                    <MenuItem value="Beginner">Beginner - New to fitness</MenuItem>
                    <MenuItem value="Intermediate">Intermediate - 6 months+ experience</MenuItem>
                    <MenuItem value="Advanced">Advanced - 2+ years experience</MenuItem>
                  </Select>
                  {formErrors.experienceLevel && <FormHelperText>{formErrors.experienceLevel}</FormHelperText>}
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth error={!!formErrors.dietaryPreference} required>
                  <InputLabel>Dietary Preference</InputLabel>
                  <Select
                    name="dietaryPreference"
                    value={formData.dietaryPreference}
                    onChange={handleInputChange}
                    label="Dietary Preference"
                  >
                    <MenuItem value="Vegetarian">Vegetarian</MenuItem>
                    <MenuItem value="Non-Vegetarian">Non-Vegetarian</MenuItem>
                    <MenuItem value="Vegan">Vegan</MenuItem>
                  </Select>
                  {formErrors.dietaryPreference && (
                    <FormHelperText>{formErrors.dietaryPreference}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSubmitProfile}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <PlayArrow />}
              >
                {loading ? 'Saving Profile...' : 'Save Profile'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Review Profile & Create Plan */}
      {activeStep === 1 && (
        <Box>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Person sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                <Typography variant="h5" fontWeight="bold">
                  Your Fitness Profile
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Age</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.age} years</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Gender</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.gender}</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Height</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.height} cm</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Current Weight</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.currentWeight} kg</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Target Weight</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.targetWeight} kg</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Weight Difference</Typography>
                    <Typography variant="h6" fontWeight="bold" color={
                      parseFloat(formData.targetWeight) < parseFloat(formData.currentWeight) ? 'success.main' : 'primary.main'
                    }>
                      {Math.abs(parseFloat(formData.currentWeight) - parseFloat(formData.targetWeight)).toFixed(1)} kg
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Fitness Goal</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.fitnessGoal}</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Experience Level</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.experienceLevel}</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="caption" color="text.secondary">Dietary Preferences</Typography>
                    <Typography variant="h6" fontWeight="bold">{formData.dietaryPreference}</Typography>
                  </Paper>
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={() => setActiveStep(0)}
                >
                  Edit Profile
                </Button>
              </Box>

              <Divider sx={{ my: 4 }} />

              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  Ready to start your fitness journey? Click the button below to create your personalized exercise and meal plan!
                </Typography>
              </Alert>

              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleCreateFirstDayPlan}
                  disabled={generating}
                  startIcon={generating ? <CircularProgress size={20} /> : <GymIcon />}
                  sx={{ 
                    py: 2, 
                    px: 6,
                    fontSize: '1.1rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  }}
                >
                  {generating ? 'Creating Your Plan...' : 'Create Your First Day Exercise Plan'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Step 2: Journey Dashboard - Same as before */}
      {activeStep === 2 && journeyData && todaysPlan && (
        <Box>
          {/* Progress Overview */}
          <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" gutterBottom>
                    Day {currentDay} of {journeyData.totalDays}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {journeyData.overview.weeklyGoal}
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={(currentDay / journeyData.totalDays) * 100}
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        backgroundColor: 'rgba(255,255,255,0.3)',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: 'white'
                        }
                      }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'center', md: 'right' } }}>
                  <Typography variant="h3" fontWeight="bold">
                    {Math.round((currentDay / journeyData.totalDays) * 100)}%
                  </Typography>
                  <Typography variant="body2">Complete</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Today's Plan */}
          <Grid container spacing={3}>
            {/* Workout Card */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <FitnessCenter sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight="bold">
                      Today's Workout
                    </Typography>
                  </Box>
                  
                  <Typography variant="h5" gutterBottom color="primary">
                    {todaysPlan.workout.title}
                  </Typography>
                  
                  <Chip 
                    label={`${todaysPlan.workout.duration}`}
                    size="small"
                    sx={{ mb: 2 }}
                  />
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                    Exercises:
                  </Typography>
                  <Box component="ul" sx={{ pl: 2 }}>
                    {todaysPlan.workout.exercises.map((exercise, idx) => (
                      <Typography component="li" key={idx} variant="body2" sx={{ mb: 1 }}>
                        {exercise}
                      </Typography>
                    ))}
                  </Box>
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      <strong>Note:</strong> {todaysPlan.workout.notes}
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>
            </Grid>

            {/* Meal Plan Card */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Restaurant sx={{ mr: 1, color: 'secondary.main' }} />
                    <Typography variant="h6" fontWeight="bold">
                      Today's Meals
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      Breakfast:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {todaysPlan.meal.breakfast}
                    </Typography>
                    
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      Lunch:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {todaysPlan.meal.lunch}
                    </Typography>
                    
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      Dinner:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {todaysPlan.meal.dinner}
                    </Typography>
                    
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      Snacks:
                    </Typography>
                    <Typography variant="body2">
                      {todaysPlan.meal.snacks}
                    </Typography>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Total Calories:</strong> {todaysPlan.meal.totalCalories}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    <strong>Macros:</strong> {todaysPlan.meal.macros}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Daily Tip */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, backgroundColor: '#f5f5f5' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp sx={{ mr: 1, color: 'success.main' }} />
                  <Typography variant="h6" fontWeight="bold">
                    💡 Today's Tip
                  </Typography>
                </Box>
                <Typography variant="body1">
                  {todaysPlan.tips}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Action Buttons */}
          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              onClick={resetJourney}
              color="error"
            >
              Reset Journey
            </Button>
            
            {currentDay < journeyData.totalDays ? (
              <Button
                variant="contained"
                size="large"
                onClick={markDayComplete}
                startIcon={<CheckCircle />}
              >
                Complete Day {currentDay}
              </Button>
            ) : (
              <Chip 
                label="Journey Complete! 🎉" 
                color="success" 
                size="large"
                sx={{ fontSize: '1rem', py: 3, px: 2 }}
              />
            )}
          </Box>
        </Box>
      )}
    </Container>
  );
}

export default PersonalizedPlan;