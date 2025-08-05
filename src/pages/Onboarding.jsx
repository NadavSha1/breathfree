import React, { useState } from "react";
import { User, Achievement } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, ArrowLeft, Sparkles, Target, Heart, Flag, PieChart, Users, Calendar as CalendarIcon, CheckCircle, ClipboardCheck, DollarSign, Clock, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import NumberStepper from "../components/ui/NumberStepper";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { AWARDS_LIBRARY } from "../components/utils/awardLibrary";

const ONBOARDING_STEPS = [
  { id: 'welcome', title: 'Welcome to BreatheFree', subtitle: 'Your personalized journey to a smoke-free life starts here.' },
  { id: 'habits', title: 'Your Smoking Habits', subtitle: 'Help us understand your current smoking patterns.' },
  { id: 'goals', title: 'Set Your Goals', subtitle: 'Choose the quit strategy that works best for you.' },
  { id: 'motivation', title: 'Find Your Why', subtitle: 'Discover what drives your desire to quit smoking.' },
  { id: 'plan', title: 'Your Personalized Plan', subtitle: 'Here\'s your custom quit strategy and milestone preview.' }
];

const QUIT_REASONS = [
  { id: 'health', label: 'Health & Wellness', icon: Heart, description: 'Improve breathing, reduce disease risk', color: 'from-blue-500 to-blue-600' },
  { id: 'family', label: 'Family & Loved Ones', icon: Users, description: 'Be present for those who matter most', color: 'from-purple-500 to-purple-600' },
  { id: 'money', label: 'Financial Savings', icon: DollarSign, description: 'Save money for better things', color: 'from-green-500 to-green-600' },
  { id: 'appearance', label: 'Look & Feel Better', icon: Sparkles, description: 'Better skin, teeth, and energy', color: 'from-pink-500 to-pink-600' },
  { id: 'freedom', label: 'Personal Freedom', icon: Flag, description: 'Break free from addiction', color: 'from-indigo-500 to-indigo-600' },
  { id: 'fitness', label: 'Physical Fitness', icon: Target, description: 'Improve athletic performance', color: 'from-orange-500 to-orange-600' }
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [habitStep, setHabitStep] = useState('part1');
  const [formData, setFormData] = useState({
    // Personal info
    age: '',
    
    // Smoking habits
    smoking_years: '',
    cigarettes_per_day_before: '',
    cost_per_pack: '',
    cigarettes_per_pack: '20',
    currency: 'USD',
    previous_quit_attempts: '0',
    longest_quit_period: '',
    
    // Goals
    quit_goal: '',
    quit_date: null,
    daily_limit: '0',
    
    // Motivation
    primary_motivation: [],
    health_goals: '',
    financial_goals: '',
    personal_motivation: '',
    
    // Settings
    notifications_enabled: false
  });
  const [errors, setErrors] = useState({});

  const currentStepData = ONBOARDING_STEPS[currentStep];
  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const toggleMotivation = (motivationId) => {
    setFormData(prev => ({
      ...prev,
      primary_motivation: prev.primary_motivation.includes(motivationId)
        ? prev.primary_motivation.filter(id => id !== motivationId)
        : [...prev.primary_motivation, motivationId]
    }));
  };
  
  const runHabitsPart1Validation = () => {
    const newErrors = {};
    const age = parseInt(formData.age);
    const smokingYears = parseInt(formData.smoking_years);
    const cigsPerDay = parseInt(formData.cigarettes_per_day_before);

    if (isNaN(age) || age <= 0 || age > 120) newErrors.age = "Please enter a valid age.";
    if (isNaN(smokingYears) || smokingYears < 0) newErrors.smoking_years = "Cannot be negative.";
    if (age > 0 && smokingYears >= age) newErrors.smoking_years = "Cannot be more than your age.";
    if (isNaN(cigsPerDay) || cigsPerDay <= 0 || cigsPerDay > 100) newErrors.cigarettes_per_day_before = "Please enter a realistic number.";
    
    return newErrors;
  };

  const handleHabitsPart1Next = () => {
    const newErrors = runHabitsPart1Validation();
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setHabitStep('part2');
    }
  };

  const runHabitsValidation = () => {
    const part1Errors = runHabitsPart1Validation();
    const newErrors = { ...part1Errors };
    
    const costPerPack = parseFloat(formData.cost_per_pack);
    if (isNaN(costPerPack) || costPerPack <= 0) newErrors.cost_per_pack = "Must be a positive number.";

    return newErrors;
  };

  const validateGoals = () => {
    if (formData.quit_goal === 'quit_date') {
      if (!formData.quit_date) return false;
      const selectedDate = new Date(formData.quit_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate.getTime() >= today.getTime();
    }
    return formData.quit_goal !== '';
  };

  const handleNext = () => {
    if (currentStepData.id === 'habits') {
      const newErrors = runHabitsValidation();
      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) return;
    }
    if (currentStepData.id === 'goals') {
      if (!validateGoals()) return;
    }
    if (currentStepData.id === 'motivation') {
      if (formData.primary_motivation.length === 0) return;
    }
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
      setHabitStep('part1');
      setErrors({});
    }
  };

  const handlePrevious = () => {
    if (currentStepData.id === 'habits' && habitStep === 'part2') {
      setHabitStep('part1');
      setErrors({});
    } else if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setHabitStep('part1');
      setErrors({});
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      // Update user data first
      await User.updateMyUserData({
        ...formData,
        age: parseInt(formData.age) || null,
        smoking_years: parseInt(formData.smoking_years) || null,
        cigarettes_per_day_before: parseInt(formData.cigarettes_per_day_before) || null,
        cost_per_pack: parseFloat(formData.cost_per_pack) || null,
        cigarettes_per_pack: parseInt(formData.cigarettes_per_pack) || null,
        daily_limit: parseInt(formData.daily_limit) || null,
        previous_quit_attempts: parseInt(formData.previous_quit_attempts) || 0,
        motivation: JSON.stringify(formData.primary_motivation),
        onboarding_completed: true,
        journey_start_date: new Date().toISOString()
      });

      // Quickly delete existing achievements and create new ones in smaller batches
      const existingAchievements = await Achievement.filter({});
      if (existingAchievements.length > 0) {
        // Delete in batches of 5 to avoid overwhelming the system
        const deletePromises = [];
        for (let i = 0; i < existingAchievements.length; i += 5) {
          const batch = existingAchievements.slice(i, i + 5);
          deletePromises.push(
            Promise.all(batch.map(achievement => Achievement.delete(achievement.id)))
          );
        }
        await Promise.all(deletePromises);
      }

      // Create achievements in smaller batches to improve performance
      const createPromises = [];
      for (let i = 0; i < AWARDS_LIBRARY.length; i += 3) {
        const batch = AWARDS_LIBRARY.slice(i, i + 3);
        createPromises.push(
          Promise.all(batch.map(template => Achievement.create({
            title: template.name,
            description: template.description,
            type: template.category,
            target_value: template.target_value,
            badge_icon: template.badge_icon,
            badge_color: template.badge_color,
            category: template.category,
            is_completed: false,
            current_progress: 0,
          })))
        );
      }
      await Promise.all(createPromises);

      navigate(createPageUrl("Home"));
    } catch (error) {
      console.error('Error completing onboarding:', error);
      alert('There was an error setting up your account. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const canProceed = () => {
    switch (currentStepData.id) {
      case 'habits':
        return Object.keys(runHabitsValidation()).length === 0;
      case 'goals':
        return validateGoals();
      case 'motivation':
        return formData.primary_motivation.length > 0;
      case 'plan':
        return true;
      default:
        return true;
    }
  };

  const calculatePotentialSavings = () => {
    const cigsPerDay = parseInt(formData.cigarettes_per_day_before) || 0;
    const costPerPack = parseFloat(formData.cost_per_pack) || 0;
    const cigsPerPack = parseInt(formData.cigarettes_per_pack) || 20;
    const dailyCost = (cigsPerDay * costPerPack) / cigsPerPack;
    return {
      daily: dailyCost.toFixed(2),
      weekly: (dailyCost * 7).toFixed(2),
      monthly: (dailyCost * 30).toFixed(2),
      yearly: (dailyCost * 365).toFixed(2)
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex flex-col justify-center items-center p-4">
      {/* Fixed header with consistent spacing */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-800">BreatheFree</span>
          </div>
          <Badge variant="secondary" className="text-xs px-3 py-1">
            Step {currentStep + 1} of {ONBOARDING_STEPS.length}
          </Badge>
        </div>
        <div className="relative">
          <Progress value={progress} className="h-2 bg-gray-200" />
          <motion.div
            className="absolute top-0 left-0 h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <Card className="p-6 md:p-8 bg-white shadow-xl rounded-2xl">
            {/* Consistent header styling */}
            <div className="text-center mb-8">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {currentStepData.title}
              </h1>
              <p className="text-gray-600 text-sm md:text-base">{currentStepData.subtitle}</p>
            </div>

            {/* Welcome Step */}
            {currentStepData.id === 'welcome' && (
              <div className="text-center space-y-8 py-4">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Sparkles className="w-12 h-12 text-white" />
                </div>
                <div className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">
                    Welcome to your personalized smoking cessation journey. We'll guide you through setting up your profile and creating a quit plan that works for you.
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <Target className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                      <p className="font-medium text-blue-800">Track Progress</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <Heart className="w-6 h-6 text-green-600 mx-auto mb-1" />
                      <p className="font-medium text-green-800">Beat Cravings</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <ClipboardCheck className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                      <p className="font-medium text-purple-800">Earn Rewards</p>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <TrendingDown className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
                      <p className="font-medium text-yellow-800">See Insights</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Habits Assessment Step with consistent spacing */}
            {currentStepData.id === 'habits' && (
              <AnimatePresence mode="wait">
                {habitStep === 'part1' && (
                  <motion.div
                    key="part1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="age" className="font-medium text-gray-800">Your Age</Label>
                      <Input 
                        id="age" 
                        type="number" 
                        min="1" 
                        max="120"
                        value={formData.age} 
                        onChange={(e) => handleInputChange('age', e.target.value)} 
                        placeholder="e.g., 30"
                        className="mt-2 h-12"
                      />
                      {errors.age && <p className="text-red-500 text-xs mt-1">{errors.age}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smoking_years" className="font-medium text-gray-800">Years Smoking</Label>
                      <Input 
                        id="smoking_years" 
                        type="number" 
                        min="0" 
                        value={formData.smoking_years} 
                        onChange={(e) => handleInputChange('smoking_years', e.target.value)} 
                        placeholder="e.g., 10"
                        className="mt-2 h-12"
                      />
                      {errors.smoking_years && <p className="text-red-500 text-xs mt-1">{errors.smoking_years}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cigarettes_per_day" className="font-medium text-gray-800">Average Cigarettes Per Day</Label>
                      <p className="text-xs text-gray-500 mt-1">An honest estimate helps us create a better plan for you.</p>
                      <Input 
                        id="cigarettes_per_day" 
                        type="number" 
                        min="1" 
                        max="100"
                        value={formData.cigarettes_per_day_before} 
                        onChange={(e) => handleInputChange('cigarettes_per_day_before', e.target.value)} 
                        placeholder="e.g., 15"
                        className="mt-2 h-12"
                      />
                      {errors.cigarettes_per_day_before && <p className="text-red-500 text-xs mt-1">{errors.cigarettes_per_day_before}</p>}
                    </div>
                    <Button 
                      onClick={handleHabitsPart1Next} 
                      className="w-full mt-6 h-12 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Next
                    </Button>
                  </motion.div>
                )}
                {habitStep === 'part2' && (
                  <motion.div
                    key="part2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="cost" className="font-medium text-gray-800">Cost Per Pack</Label>
                        <p className="text-xs text-gray-500 mt-1">Helps calculate savings.</p>
                        <Input 
                          id="cost" 
                          type="number" 
                          min="0" 
                          step="0.01" 
                          value={formData.cost_per_pack} 
                          onChange={(e) => handleInputChange('cost_per_pack', e.target.value)} 
                          placeholder="10.50" 
                          className="mt-2 h-12"
                        />
                        {errors.cost_per_pack && <p className="text-red-500 text-xs mt-1">{errors.cost_per_pack}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cigarettes_per_pack" className="font-medium text-gray-800">Cigs Per Pack</Label>
                        <Select value={formData.cigarettes_per_pack} onValueChange={(value) => handleInputChange('cigarettes_per_pack', value)}>
                          <SelectTrigger className="mt-2 h-12"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10 cigarettes</SelectItem>
                            <SelectItem value="20">20 cigarettes</SelectItem>
                            <SelectItem value="25">25 cigarettes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency" className="font-medium text-gray-800">Currency</Label>
                      <Select value={formData.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                        <SelectTrigger className="mt-2 h-12"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD ($)</SelectItem>
                          <SelectItem value="EUR">EUR (€)</SelectItem>
                          <SelectItem value="GBP">GBP (£)</SelectItem>
                          <SelectItem value="CAD">CAD ($)</SelectItem>
                          <SelectItem value="AUD">AUD ($)</SelectItem>
                          <SelectItem value="NIS">NIS (₪)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="previous_attempts" className="font-medium text-gray-800">Previous Quit Attempts</Label>
                      <Select value={formData.previous_quit_attempts} onValueChange={(value) => handleInputChange('previous_quit_attempts', value)}>
                        <SelectTrigger className="mt-2 h-12"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">This is my first time</SelectItem>
                          <SelectItem value="1">1-2 attempts</SelectItem>
                          <SelectItem value="3">3-5 attempts</SelectItem>
                          <SelectItem value="6">More than 5</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {parseInt(formData.previous_quit_attempts) > 0 && (
                      <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="space-y-2">
                        <Label htmlFor="longest_quit" className="font-medium text-gray-800">Longest Previous Quit Period</Label>
                        <Select value={formData.longest_quit_period} onValueChange={(value) => handleInputChange('longest_quit_period', value)}>
                          <SelectTrigger className="mt-2 h-12"><SelectValue placeholder="Select duration" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hours">A few hours</SelectItem>
                            <SelectItem value="days">A few days</SelectItem>
                            <SelectItem value="weeks">A few weeks</SelectItem>
                            <SelectItem value="months">A few months</SelectItem>
                            <SelectItem value="year">Over a year</SelectItem>
                          </SelectContent>
                        </Select>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Goal Setting Step with consistent styling */}
            {currentStepData.id === 'goals' && (
              <div className="space-y-4">
                {[
                  { value: 'quit_completely', title: 'Quit Completely', description: 'Stop smoking entirely, starting today.', icon: Flag, color: 'from-red-500 to-red-600' },
                  { value: 'quit_date', title: 'Set a Quit Date', description: 'Choose a future date to stop smoking.', icon: CalendarIcon, color: 'from-blue-500 to-blue-600' },
                  { value: 'reduce', title: 'Reduce Gradually', description: 'Cut down slowly over time.', icon: TrendingDown, color: 'from-orange-500 to-orange-600' },
                  { value: 'maintain_current', title: 'Track & Monitor', description: 'Monitor habits without a specific quit goal yet.', icon: PieChart, color: 'from-purple-500 to-purple-600' }
                ].map((goal) => {
                  const GoalIcon = goal.icon;
                  const isSelected = formData.quit_goal === goal.value;
                  return (
                    <motion.div
                      key={goal.value}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <Button
                        variant="ghost"
                        onClick={() => handleInputChange('quit_goal', goal.value)}
                        className={`h-auto p-4 justify-start w-full text-left border-2 transition-all duration-300 ${
                          isSelected 
                            ? `bg-gradient-to-r text-white border-transparent shadow-lg scale-105 ${goal.color}`
                            : 'bg-white text-gray-900 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-4 w-full">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-gray-100'}`}>
                            <GoalIcon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                          </div>
                          <div className="flex-1">
                            <div className={`font-semibold text-left ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                              {goal.title}
                            </div>
                            <div className={`text-sm font-normal text-left ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                              {goal.description}
                            </div>
                          </div>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: "spring", stiffness: 400, damping: 20 }}
                            >
                              <CheckCircle className="w-6 h-6 text-white" />
                            </motion.div>
                          )}
                        </div>
                      </Button>
                    </motion.div>
                  );
                })}
                
                {/* Sub-options with consistent spacing */}
                <AnimatePresence mode="wait">
                  {formData.quit_goal === 'quit_date' && (
                    <motion.div 
                      initial={{opacity: 0, height: 0}} 
                      animate={{opacity: 1, height: 'auto'}} 
                      exit={{opacity: 0, height: 0}}
                      transition={{ duration: 0.3 }}
                      className="pt-4 space-y-2"
                    >
                      <Label className="font-medium text-gray-800">Your Target Quit Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal h-12">
                            <CalendarIcon className="mr-3 h-4 w-4" />
                            {formData.quit_date ? format(formData.quit_date, 'PPP') : 'Select a date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar 
                            mode="single" 
                            selected={formData.quit_date} 
                            onSelect={(date) => handleInputChange('quit_date', date)} 
                            disabled={(date) => date < new Date().setHours(0,0,0,0)}
                            initialFocus 
                          />
                        </PopoverContent>
                      </Popover>
                      {formData.quit_goal === 'quit_date' && !validateGoals() && (
                        <motion.p 
                          initial={{opacity: 0}} 
                          animate={{opacity: 1}}
                          className="text-red-500 text-xs mt-1"
                        >
                          Please select a future date (or today).
                        </motion.p>
                      )}
                    </motion.div>
                  )}

                  {(formData.quit_goal === 'reduce' || formData.quit_goal === 'maintain_current') && (
                    <motion.div 
                      initial={{opacity: 0, height: 0}} 
                      animate={{opacity: 1, height: 'auto'}} 
                      exit={{opacity: 0, height: 0}}
                      transition={{ duration: 0.3 }}
                      className="pt-4 space-y-4"
                    >
                      <Label className="font-medium text-gray-800">Daily Cigarette Target</Label>
                      <div className="py-4">
                        <div className="text-center mb-4">
                          <span className="text-4xl font-bold text-blue-600">{parseInt(formData.daily_limit) || 0}</span>
                          <span className="text-lg text-gray-500 ml-2">cigarettes/day</span>
                        </div>
                        <Slider
                          value={[parseInt(formData.daily_limit) || 0]}
                          onValueChange={(value) => handleInputChange('daily_limit', String(value[0]))}
                          max={parseInt(formData.cigarettes_per_day_before) || 40}
                          min={0}
                          step={1}
                          className="mt-4"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-2">
                          <span>0 (Quit completely)</span>
                          <span>{parseInt(formData.cigarettes_per_day_before) || 40}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Motivation Step with consistent button styling */}
            {currentStepData.id === 'motivation' && (
              <div className="space-y-6">
                <div>
                  <Label className="text-base font-semibold mb-4 block">What motivates you to quit? (Select all that apply)</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {QUIT_REASONS.map((reason) => {
                      const ReasonIcon = reason.icon;
                      const isSelected = formData.primary_motivation.includes(reason.id);
                      return (
                        <motion.div
                          key={reason.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        >
                          <Button
                            variant="ghost"
                            onClick={() => toggleMotivation(reason.id)}
                            className={`h-auto p-4 justify-start text-left border-2 transition-all duration-300 ${
                              isSelected 
                                ? `bg-gradient-to-r text-white border-transparent shadow-lg ${reason.color}`
                                : 'bg-white text-gray-900 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center gap-4 w-full">
                              <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-gray-100'}`}>
                                <ReasonIcon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                              </div>
                              <div className="flex-1">
                                <div className={`font-medium text-sm text-left ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                                  {reason.label}
                                </div>
                                <div className={`text-xs font-normal text-left ${isSelected ? 'text-white/90' : 'text-gray-500'}`}>
                                  {reason.description}
                                </div>
                              </div>
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0, rotate: -180 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                >
                                  <CheckCircle className="w-5 h-5 text-white" />
                                </motion.div>
                              )}
                            </div>
                          </Button>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Personal motivation with consistent styling */}
                <motion.div layout className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <Label htmlFor="personal_motivation" className="font-medium text-gray-800 flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Personal Motivation (Optional)
                  </Label>
                  <Textarea 
                    id="personal_motivation" 
                    value={formData.personal_motivation} 
                    onChange={(e) => handleInputChange('personal_motivation', e.target.value)} 
                    placeholder="What's your personal reason for quitting? We'll remind you of this when things get tough..." 
                    rows={3} 
                    className="mt-2" 
                  />
                </motion.div>

                {/* Money savings preview */}
                {formData.primary_motivation.includes('money') && (
                  <motion.div 
                    initial={{opacity: 0, y: 20}} 
                    animate={{opacity: 1, y: 0}} 
                    className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200"
                  >
                    <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      💰 Your Potential Savings
                    </h4>
                    {formData.cigarettes_per_day_before && formData.cost_per_pack && (
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Daily', value: calculatePotentialSavings().daily },
                          { label: 'Weekly', value: calculatePotentialSavings().weekly },
                          { label: 'Monthly', value: calculatePotentialSavings().monthly },
                          { label: 'Yearly', value: calculatePotentialSavings().yearly }
                        ].map((saving, index) => (
                          <motion.div
                            key={saving.label}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-lg p-3 text-center shadow-sm"
                          >
                            <div className="text-lg font-bold text-green-700">${saving.value}</div>
                            <div className="text-xs text-green-600">{saving.label}</div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            {/* Plan Step with consistent card styling */}
            {currentStepData.id === 'plan' && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Target className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Your Personalized Quit Plan</h3>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <Flag className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-gray-900">Your Goal: </span>
                      <span className="text-blue-600 font-medium">
                        {
                          {
                            'quit_completely': 'Quit Completely Today',
                            'quit_date': `Quit on ${formData.quit_date ? format(formData.quit_date, 'MMMM d, yyyy') : ''}`,
                            'reduce': 'Reduce Gradually',
                            'maintain_current': 'Track & Monitor Habits'
                          }[formData.quit_goal]
                        }
                      </span>
                    </div>
                  </div>
                  
                  {(formData.quit_goal === 'reduce' || formData.quit_goal === 'maintain_current') && (
                    <div className="flex items-start gap-3">
                      <Target className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-semibold text-gray-900">Daily Target: </span>
                        <span className="text-green-600 font-medium">{formData.daily_limit} cigarettes per day</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-3">
                    <Heart className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-gray-900">Primary Motivation: </span>
                      <span className="text-red-600 font-medium">
                        {formData.primary_motivation.map(id => 
                          QUIT_REASONS.find(r => r.id === id)?.label
                        ).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">🏆 Your Achievement Journey Preview</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {AWARDS_LIBRARY.slice(0, 4).map((achievement, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs font-bold">?</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-gray-900 truncate">{achievement.name}</div>
                          <div className="text-xs text-gray-600 truncate">{achievement.description}</div>
                        </div>
                        <Badge variant="outline" className="text-xs px-2 py-1">Coming Soon</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-gray-600 text-sm">
                    🎉 You're all set! Your journey to a smoke-free life begins now. Remember: every cigarette you don't smoke is a victory.
                  </p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Fixed footer with consistent button styling */}
      <div className="flex justify-between items-center mt-8 w-full max-w-md">
        <Button 
          variant="ghost" 
          onClick={handlePrevious} 
          disabled={currentStep === 0 && habitStep === 'part1'}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </Button>

        {!(currentStepData.id === 'habits' && habitStep === 'part1') && (
          currentStep < ONBOARDING_STEPS.length - 1 ? (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={handleNext} 
                disabled={!canProceed()}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white px-6 py-2 h-12 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={handleComplete} 
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-6 py-2 h-12 flex items-center gap-2" 
                disabled={isCompleting}
              >
                {isCompleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>Start My Journey <Sparkles className="w-4 h-4" /></>
                )}
              </Button>
            </motion.div>
          )
        )}
      </div>
    </div>
  );
}