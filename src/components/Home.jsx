// src/components/Home.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  FitnessCenter,
  Restaurant,
  QuestionAnswer,
  CalendarMonth,
  Psychology,
  EmojiEvents,
} from '@mui/icons-material';

const features = [
  {
    title: 'Ask Questions',
    description: 'Get instant answers to your fitness and nutrition questions from our AI assistant.',
    icon: <QuestionAnswer sx={{ fontSize: 40 }} />,
    path: '/ask',
    color: '#1976d2',
  },
  {
    title: 'Workout Plans',
    description: 'Generate personalized workout routines based on your goals and experience level.',
    icon: <FitnessCenter sx={{ fontSize: 40 }} />,
    path: '/workout-plan',
    color: '#dc004e',
  },
  {
    title: 'Meal Plans',
    description: 'Create customized meal plans with macro breakdowns and nutrition guidance.',
    icon: <Restaurant sx={{ fontSize: 40 }} />,
    path: '/meal-plan',
    color: '#ff9800',
  },
  {
    title: 'Complete Plan',
    description: 'Get a comprehensive fitness plan including workouts, meals, and supplements.',
    icon: <EmojiEvents sx={{ fontSize: 40 }} />,
    path: '/complete-plan',
    color: '#4caf50',
  },
  {
    title: 'Smart Scheduling',
    description: 'Schedule automated reports to be delivered via email or WhatsApp.',
    icon: <CalendarMonth sx={{ fontSize: 40 }} />,
    path: '/scheduler',
    color: '#9c27b0',
  },
  {
    title: 'AI-Powered',
    description: 'Backed by advanced AI technology for personalized fitness guidance.',
    icon: <Psychology sx={{ fontSize: 40 }} />,
    path: '/ask',
    color: '#00bcd4',
  },
  {
  title: 'Personalized Journey',
  description: 'Start your custom 7-day fitness journey with daily workouts and meal plans.',
  icon: <CalendarMonth sx={{ fontSize: 40 }} />,
  path: '/personalized-plan',
  color: '#2196f3',
}
];

function Home() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 4,
          color: 'white',
          mb: 6,
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
          💪 Fitness AI
        </Typography>
        <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 4 }}>
          Your Personal AI Fitness & Nutrition Coach
        </Typography>
        <Typography variant="body1" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          Get personalized workout plans, meal plans, and expert fitness advice powered by
          artificial intelligence. Start your fitness journey today!
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/ask')}
            sx={{
              backgroundColor: 'white',
              color: '#667eea',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
            startIcon={<QuestionAnswer />}
          >
            Ask a Question
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/complete-plan')}
            sx={{
              borderColor: 'white',
              color: 'white',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
            startIcon={<FitnessCenter />}
          >
            Generate Plan
          </Button>
        </Box>
      </Box>

      {/* Features Section */}
      <Box sx={{ mb: 8 }}>
        <Typography
          variant="h4"
          component="h2"
          gutterBottom
          textAlign="center"
          fontWeight="bold"
          sx={{ mb: 4 }}
        >
          Features
        </Typography>
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 2,
                      borderRadius: '50%',
                      backgroundColor: `${feature.color}15`,
                      color: feature.color,
                      mb: 2,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(feature.path)}
                    sx={{ color: feature.color }}
                  >
                    Try Now →
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Call to Action */}
      <Box
        sx={{
          textAlign: 'center',
          py: 6,
          backgroundColor: 'primary.main',
          borderRadius: 4,
          color: 'white',
        }}
      >
        <Typography variant="h4" component="h2" gutterBottom fontWeight="bold">
          Ready to Transform Your Fitness Journey?
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          Start getting personalized fitness advice in seconds
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/ask')}
          sx={{
            backgroundColor: 'white',
            color: 'primary.main',
            '&:hover': {
              backgroundColor: '#f5f5f5',
            },
          }}
        >
          Get Started Now
        </Button>
      </Box>
    </Container>
  );
}

export default Home;