// src/components/Scheduler.jsx
import React, { useState, useEffect } from 'react';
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
  Chip,
  Card,
  CardContent,
  CardActions,
  Switch,
  FormControlLabel,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import {
  CalendarMonth,
  Add,
  Delete,
  Refresh,
  Schedule,
  Email,
  WhatsApp,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { schedulerAPI } from '../services/api';

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function Scheduler() {
  const [tabValue, setTabValue] = useState(0);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    scheduleType: 'ONE_TIME',
    scheduledDateTime: '',
    cronExpression: '',
    email: '',
    whatsappNumber: '',
    reportName: '',
    generatePdf: true,
    sendEmail: false,
    sendWhatsApp: false,
    // Plan details
    goal: '',
    experience: '',
    daysPerWeek: '',
    targetCalories: '',
    dietaryPreference: '',
  });

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      const response = await schedulerAPI.getAllSchedules();
      if (response.success) {
        setSchedules(Object.entries(response.schedules));
      }
    } catch (error) {
      console.error('Error loading schedules:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    if (formData.scheduleType === 'ONE_TIME' && !formData.scheduledDateTime) {
      toast.error('Please select a date and time');
      return;
    }
    if (formData.scheduleType === 'RECURRING' && !formData.cronExpression) {
      toast.error('Please enter a cron expression');
      return;
    }
    if (!formData.sendEmail && !formData.sendWhatsApp) {
      toast.error('Please enable at least one delivery method (Email or WhatsApp)');
      return;
    }

    setLoading(true);

    try {
      const scheduleRequest = {
        scheduleType: formData.scheduleType,
        scheduledDateTime: formData.scheduleType === 'ONE_TIME' ? formData.scheduledDateTime : null,
        cronExpression: formData.scheduleType === 'RECURRING' ? formData.cronExpression : null,
        email: formData.sendEmail ? formData.email : null,
        whatsappNumber: formData.sendWhatsApp ? formData.whatsappNumber : null,
        reportName: formData.reportName || 'Fitness Report',
        generatePdf: formData.generatePdf,
        sendEmail: formData.sendEmail,
        sendWhatsApp: formData.sendWhatsApp,
        planRequest: {
          goal: formData.goal,
          experience: formData.experience,
          daysPerWeek: formData.daysPerWeek,
          targetCalories: formData.targetCalories,
          dietaryPreference: formData.dietaryPreference,
        },
      };

      const response = await schedulerAPI.scheduleReport(scheduleRequest);
      
      if (response.success) {
        toast.success(`Schedule created successfully! ID: ${response.scheduleId.substring(0, 8)}...`);
        loadSchedules();
        handleReset();
      }
    } catch (error) {
      console.error('Error creating schedule:', error);
      toast.error('Failed to create schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSchedule = async (scheduleId) => {
    if (!window.confirm('Are you sure you want to cancel this schedule?')) return;

    try {
      const response = await schedulerAPI.cancelSchedule(scheduleId);
      if (response.success) {
        toast.success('Schedule cancelled successfully');
        loadSchedules();
      }
    } catch (error) {
      console.error('Error cancelling schedule:', error);
      toast.error('Failed to cancel schedule');
    }
  };

  const handleReset = () => {
    setFormData({
      scheduleType: 'ONE_TIME',
      scheduledDateTime: '',
      cronExpression: '',
      email: '',
      whatsappNumber: '',
      reportName: '',
      generatePdf: true,
      sendEmail: false,
      sendWhatsApp: false,
      goal: '',
      experience: '',
      daysPerWeek: '',
      targetCalories: '',
      dietaryPreference: '',
    });
  };

  const cronExamples = [
    { label: 'Every day at 9 AM', value: '0 0 9 * * *' },
    { label: 'Every Monday at 8 AM', value: '0 0 8 * * MON' },
    { label: 'Every Sunday at 6 PM', value: '0 0 18 * * SUN' },
    { label: 'Weekdays at 7 AM', value: '0 0 7 * * MON-FRI' },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <CalendarMonth sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Schedule Reports
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Schedule fitness reports to be automatically generated and delivered via email or WhatsApp.
      </Alert>

      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
        <Tab label="Create Schedule" icon={<Add />} iconPosition="start" />
        <Tab label={`Active Schedules (${schedules.length})`} icon={<Schedule />} iconPosition="start" />
      </Tabs>

      {/* Create Schedule Tab */}
      <TabPanel value={tabValue} index={0}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>
              Schedule Details
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              {/* Schedule Type */}
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Schedule Type</InputLabel>
                  <Select
                    name="scheduleType"
                    value={formData.scheduleType}
                    onChange={handleChange}
                    label="Schedule Type"
                  >
                    <MenuItem value="ONE_TIME">One-Time (Specific Date/Time)</MenuItem>
                    <MenuItem value="RECURRING">Recurring (Cron Expression)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* One-Time: Date/Time Picker */}
              {formData.scheduleType === 'ONE_TIME' && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Scheduled Date & Time"
                    name="scheduledDateTime"
                    type="datetime-local"
                    value={formData.scheduledDateTime}
                    onChange={handleChange}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              )}

              {/* Recurring: Cron Expression */}
              {formData.scheduleType === 'RECURRING' && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Cron Expression"
                      name="cronExpression"
                      value={formData.cronExpression}
                      onChange={handleChange}
                      required
                      placeholder="0 0 9 * * MON"
                      helperText="Format: second minute hour day month dayOfWeek"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Quick Examples:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {cronExamples.map((example, index) => (
                        <Chip
                          key={index}
                          label={example.label}
                          onClick={() =>
                            setFormData({ ...formData, cronExpression: example.value })
                          }
                          size="small"
                        />
                      ))}
                    </Box>
                  </Grid>
                </>
              )}

              {/* Delivery Options */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                  Delivery Options
                </Typography>
                <Divider />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.sendEmail}
                      onChange={handleChange}
                      name="sendEmail"
                    />
                  }
                  label="Send via Email"
                />
                {formData.sendEmail && (
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    sx={{ mt: 1 }}
                  />
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.sendWhatsApp}
                      onChange={handleChange}
                      name="sendWhatsApp"
                    />
                  }
                  label="Send via WhatsApp"
                />
                {formData.sendWhatsApp && (
                  <TextField
                    fullWidth
                    label="WhatsApp Number"
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    required
                    placeholder="919876543210"
                    helperText="Format: Country code + number"
                    sx={{ mt: 1 }}
                  />
                )}
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Report Name (Optional)"
                  name="reportName"
                  value={formData.reportName}
                  onChange={handleChange}
                  placeholder="My Weekly Fitness Report"
                />
              </Grid>

              {/* Plan Details */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                  Fitness Plan Details
                </Typography>
                <Divider />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Goal</InputLabel>
                  <Select name="goal" value={formData.goal} onChange={handleChange} label="Goal">
                    <MenuItem value="muscle gain">Muscle Gain</MenuItem>
                    <MenuItem value="fat loss">Fat Loss</MenuItem>
                    <MenuItem value="strength training">Strength Training</MenuItem>
                    <MenuItem value="endurance">Endurance</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Experience</InputLabel>
                  <Select
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    label="Experience"
                  >
                    <MenuItem value="beginner">Beginner</MenuItem>
                    <MenuItem value="intermediate">Intermediate</MenuItem>
                    <MenuItem value="advanced">Advanced</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth required>
                  <InputLabel>Days/Week</InputLabel>
                  <Select
                    name="daysPerWeek"
                    value={formData.daysPerWeek}
                    onChange={handleChange}
                    label="Days/Week"
                  >
                    <MenuItem value="3">3</MenuItem>
                    <MenuItem value="4">4</MenuItem>
                    <MenuItem value="5">5</MenuItem>
                    <MenuItem value="6">6</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Target Calories"
                  name="targetCalories"
                  type="number"
                  value={formData.targetCalories}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth required>
                  <InputLabel>Diet</InputLabel>
                  <Select
                    name="dietaryPreference"
                    value={formData.dietaryPreference}
                    onChange={handleChange}
                    label="Diet"
                  >
                    <MenuItem value="balanced">Balanced</MenuItem>
                    <MenuItem value="vegetarian">Vegetarian</MenuItem>
                    <MenuItem value="vegan">Vegan</MenuItem>
                    <MenuItem value="keto">Keto</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <CalendarMonth />}
                fullWidth
              >
                {loading ? 'Creating...' : 'Create Schedule'}
              </Button>
              <Button variant="outlined" onClick={handleReset} disabled={loading}>
                Reset
              </Button>
            </Box>
          </Box>
        </Paper>
      </TabPanel>

      {/* Active Schedules Tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Active Schedules</Typography>
          <IconButton onClick={loadSchedules} color="primary">
            <Refresh />
          </IconButton>
        </Box>

        {schedules.length === 0 ? (
          <Alert severity="info">No active schedules. Create one from the "Create Schedule" tab.</Alert>
        ) : (
          <Grid container spacing={2}>
            {schedules.map(([scheduleId, schedule]) => (
              <Grid item xs={12} md={6} key={scheduleId}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {schedule.reportName || 'Fitness Report'}
                      </Typography>
                      <Chip
                        label={schedule.scheduleType}
                        size="small"
                        color={schedule.scheduleType === 'ONE_TIME' ? 'primary' : 'secondary'}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Goal:</strong> {schedule.planRequest?.goal}
                    </Typography>
                    {schedule.scheduledDateTime && (
                      <Typography variant="body2" color="text.secondary">
                        <strong>Scheduled:</strong> {new Date(schedule.scheduledDateTime).toLocaleString()}
                      </Typography>
                    )}
                    {schedule.cronExpression && (
                      <Typography variant="body2" color="text.secondary">
                        <strong>Cron:</strong> {schedule.cronExpression}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      {schedule.sendEmail && (
                        <Chip icon={<Email />} label={schedule.email} size="small" />
                      )}
                      {schedule.sendWhatsApp && (
                        <Chip icon={<WhatsApp />} label={schedule.whatsappNumber} size="small" />
                      )}
                    </Box>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => handleCancelSchedule(scheduleId)}
                    >
                      Cancel
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>
    </Container>
  );
}

export default Scheduler;