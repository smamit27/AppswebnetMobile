import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useCollection } from '../hooks/useCollection';

const WORKOUT_TYPES = ['Cardio', 'Strength', 'Yoga', 'Pilates', 'Walk', 'Cycling', 'Swimming', 'HIIT', 'Custom'];
const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DIET_PLANS: Record<string, any> = {
  Amit: {
    'Monday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1 Banana 🍌 or Handful of Almonds 🌰', protein: 2 },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Gym (Push Day)' },
      { time: '09:30 AM', name: 'Post-Workout 💪', desc: 'Protein: 5 Boiled Egg Whites 🥚 OR 100g Roasted Soya Chunks 🧆', protein: 25 },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 3 Egg Whites 🥚 & 1 Yolk 🍳. Carbs: Oats 🥣', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 150g Chicken 🍗 / Soya Chunks 🧆 + 1 bowl Dal 🍲', protein: 50 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Protein: Boiled Chana 🥗. Carbs: Roasted Makhana 🍿', protein: 10 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗. Veggies: Salad 🥗', protein: 35 }
    ],
    'Tuesday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1 Banana 🍌 or Handful of Almonds 🌰', protein: 2 },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Gym (Pull Day)' },
      { time: '09:30 AM', name: 'Post-Workout 💪', desc: 'Protein: 5 Boiled Egg Whites 🥚 OR 100g Roasted Soya Chunks 🧆', protein: 25 },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 3 Egg Whites 🥚 & 1 Yolk 🍳. Carbs: Oats 🥣', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 150g Chicken 🍗 / Soya Chunks 🧆 + 1 bowl Dal 🍲', protein: 50 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Protein: Boiled Chana 🥗. Carbs: Roasted Makhana 🍿', protein: 10 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗. Veggies: Salad 🥗', protein: 35 }
    ],
    'Wednesday': [
      { time: '07:00 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Active Recovery' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: Besan Chilla 🥞 / 3 Egg Whites 🥚. Carbs: Poha 🍛', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 + Curd 🥛. Carbs: 1 Roti 🫓 (Low carb)', protein: 45 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Fats/Protein: Handful of Almonds/Walnuts 🌰', protein: 8 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Fish 🐟 / Paneer Tikka 🧀 / Chicken 🍗. Veggies: Steamed Veggies 🥦', protein: 40 }
    ],
    'Thursday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1 Banana 🍌 or Handful of Almonds 🌰', protein: 2 },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Gym (Leg Day)' },
      { time: '09:30 AM', name: 'Post-Workout 💪', desc: 'Protein: 5 Boiled Egg Whites 🥚 OR 100g Roasted Soya Chunks 🧆', protein: 25 },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 3 Egg Whites 🥚 & 1 Yolk 🍳. Carbs: Oats 🥣', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 150g Chicken 🍗 / Soya Chunks 🧆 + 1 bowl Dal 🍲', protein: 50 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Protein: Boiled Chana 🥗. Carbs: Roasted Makhana 🍿', protein: 10 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗. Veggies: Salad 🥗', protein: 35 }
    ],
    'Friday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1 Banana 🍌 or Handful of Almonds 🌰', protein: 2 },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Gym (Push Day)' },
      { time: '09:30 AM', name: 'Post-Workout 💪', desc: 'Protein: 5 Boiled Egg Whites 🥚 OR 100g Roasted Soya Chunks 🧆', protein: 25 },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 3 Egg Whites 🥚 & 1 Yolk 🍳. Carbs: Oats 🥣', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 150g Chicken 🍗 / Soya Chunks 🧆 + 1 bowl Dal 🍲', protein: 50 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Protein: Boiled Chana 🥗. Carbs: Roasted Makhana 🍿', protein: 10 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗. Veggies: Salad 🥗', protein: 35 }
    ],
    'Saturday': [
      { time: '07:00 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Apple Cider Vinegar 🍎' },
      { time: '08:00 AM', name: 'WORKOUT: Gym/Class 🏋️', desc: 'Yoga 🧘‍♂️, Dance 🕺, Burn 🔥, HRX, or Gym (Legs/Core)' },
      { time: '09:30 AM', name: 'Post-Workout 💪', desc: 'Protein: 5 Boiled Egg Whites 🥚 OR 100g Roasted Soya Chunks 🧆', protein: 25 },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: Besan Chilla 🥞 / 3 Egg Whites 🥚. Carbs: Poha 🍛', protein: 25 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 + Curd 🥛. Carbs: 1 Roti 🫓', protein: 45 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Fats/Protein: Handful of Almonds 🌰', protein: 8 },
      { time: '08:30 PM', name: 'Dinner 🍕', desc: 'Cheat Meal / Flexible. (Keep protein high!)', protein: 40 }
    ],
    'Sunday': [
      { time: '08:00 AM', name: 'Wake Up 🌅', desc: 'Black Coffee ☕ or Green Tea 🍵' },
      { time: '09:00 AM', name: 'REST DAY 🧘‍♂️', desc: 'Full recovery, stretching, foam rolling if needed' },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: Omelette (2 whole eggs 🥚) / Paneer Bhurji 🧀', protein: 25 },
      { time: '02:00 PM', name: 'Lunch 🍱', desc: 'Protein: Chicken 🍗 / Fish 🐟 / Paneer 🧀. Carbs: Rice 🍚', protein: 50 },
      { time: '05:30 PM', name: 'Evening Snack 🍵', desc: 'Protein: Greek Yogurt 🍦. Carbs: Fruits 🍉', protein: 15 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Tofu 🍢 / Chicken 🍗 / Fish 🐟. Veggies: Grilled Veggies 🥦', protein: 40 }
    ]
  },
  Sweta: {
    'Monday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1/2 Banana 🍌 or 5 Almonds 🌰', protein: 1 },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Yoga 🧘‍♀️, Dance 💃, Burn 🔥, or Light Strength' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Carbs: Roasted Makhana 🍿 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗 / Tofu 🍢. Veggies: Light Soup 🥣 & Salad 🥗', protein: 20 }
    ],
    'Tuesday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1/2 Banana 🍌 or 5 Almonds 🌰', protein: 1 },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Yoga 🧘‍♀️, Dance 💃, Burn 🔥, or Light Strength' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Carbs: Roasted Makhana 🍿 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗 / Tofu 🍢. Veggies: Light Soup 🥣 & Salad 🥗', protein: 20 }
    ],
    'Wednesday': [
      { time: '07:00 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Active Recovery or Light Walk 🚶‍♀️' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Carbs: Roasted Makhana 🍿 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗 / Tofu 🍢. Veggies: Light Soup 🥣 & Salad 🥗', protein: 20 }
    ],
    'Thursday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1/2 Banana 🍌 or 5 Almonds 🌰', protein: 1 },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Yoga 🧘‍♀️, Dance 💃, Burn 🔥, or Light Strength' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Carbs: Roasted Makhana 🍿 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗 / Tofu 🍢. Veggies: Light Soup 🥣 & Salad 🥗', protein: 20 }
    ],
    'Friday': [
      { time: '06:30 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '07:30 AM', name: 'Pre-Workout ⚡', desc: 'Carbs: 1/2 Banana 🍌 or 5 Almonds 🌰', protein: 1 },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Yoga 🧘‍♀️, Dance 💃, Burn 🔥, or Light Strength' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Carbs: Roasted Makhana 🍿 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Grilled Paneer 🧀 / Chicken 🍗 / Tofu 🍢. Veggies: Light Soup 🥣 & Salad 🥗', protein: 20 }
    ],
    'Saturday': [
      { time: '07:00 AM', name: 'Wake Up 🌅', desc: 'Warm water with lemon 🍋 / Chia seeds 🌿' },
      { time: '08:00 AM', name: 'WORKOUT 🏋️‍♀️', desc: 'Yoga 🧘‍♀️ or Outdoor Walk 🚶‍♀️' },
      { time: '09:30 AM', name: 'Breakfast 🍳', desc: 'Protein: 2 Egg Whites 🥚 & 1 Yolk 🍳 OR Besan Chilla 🥞. Carbs: Oats 🥣 or Poha 🍛', protein: 15 },
      { time: '01:30 PM', name: 'Lunch 🍱', desc: 'Protein: 1 bowl Dal 🍲 / Chicken 🍗. Carbs: 1 Roti 🫓. Veggies: Subzi 🥦 & Salad 🥗', protein: 20 },
      { time: '05:00 PM', name: 'Evening Snack 🍵', desc: 'Fats/Protein: Handful of Almonds 🌰 with Green Tea 🍵', protein: 5 },
      { time: '08:30 PM', name: 'Dinner 🍕', desc: 'Flexible Meal! 🥂 Enjoy in moderation.', protein: 20 }
    ],
    'Sunday': [
      { time: '08:00 AM', name: 'Wake Up 🌅', desc: 'Black Coffee ☕ or Green Tea 🍵' },
      { time: '09:00 AM', name: 'REST DAY 🧘‍♀️', desc: 'Full recovery, stretching, foam rolling if needed' },
      { time: '10:30 AM', name: 'Breakfast 🍳', desc: 'Protein: Omelette (2 whole eggs 🥚) / Paneer Bhurji 🧀. Carbs: 1 slice whole wheat bread 🍞', protein: 15 },
      { time: '02:00 PM', name: 'Lunch 🍱', desc: 'Protein: Chicken 🍗 / Fish 🐟 / Paneer 🧀. Carbs: Small portion of rice 🍚. Veggies: Lots of salad 🥗', protein: 25 },
      { time: '05:30 PM', name: 'Evening Snack 🍵', desc: 'Protein: Greek Yogurt 🍦. Carbs: Fruits 🍉', protein: 10 },
      { time: '08:30 PM', name: 'Dinner 🍽️', desc: 'Protein: Tofu 🍢 / Chicken 🍗 / Fish 🐟. Carbs: Light Soup 🥣. Veggies: Grilled Veggies 🥦', protein: 20 }
    ]
  }
};

const PROJECTIONS: Record<string, Array<{ week: string; weight: number }>> = {
  Amit: [
    { week: 'Wk 1', weight: 85.7 },
    { week: 'Wk 4', weight: 84.5 },
    { week: 'Wk 8', weight: 83.0 },
    { week: 'Wk 12', weight: 81.5 },
    { week: 'Wk 16', weight: 80.0 },
    { week: 'Wk 20', weight: 79.0 },
  ],
  Sweta: [
    { week: 'Wk 1', weight: 59.0 },
    { week: 'Wk 4', weight: 58.5 },
    { week: 'Wk 8', weight: 58.0 },
    { week: 'Wk 12', weight: 57.5 },
    { week: 'Wk 16', weight: 57.0 },
    { week: 'Wk 20', weight: 57.0 },
  ],
};

export default function GymScreen() {
  const { user, isAuthorized } = useAuth();
  const [activePerson, setActivePerson] = useState<'Amit' | 'Sweta'>('Amit');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [modalVisible, setModalVisible] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);

  // Weight & Height state management
  const [weightState, setWeightState] = useState<{ Amit: string; Sweta: string }>({ Amit: '85.7', Sweta: '59.0' });
  const [heightState, setHeightState] = useState<{ Amit: string; Sweta: string }>({ Amit: '176', Sweta: '160' });

  // Checked meals state
  const [tickedMeals, setTickedMeals] = useState<Record<string, boolean>>({});

  // Form states for adding workout log
  const [workoutType, setWorkoutType] = useState('Strength');
  const [duration, setDuration] = useState('45');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const collectionPath = `activities/${activePerson.toLowerCase()}/gym`;
  const { items, add, remove } = useCollection(collectionPath, [], user);

  const sortedWorkouts = useMemo(() => {
    return [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [items]);

  const handleAddWorkout = async () => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Only authorized users can log workouts.');
      return;
    }
    try {
      await add({
        date,
        type: workoutType,
        duration: parseInt(duration) || 0,
        calories: parseInt(calories) || 0,
        notes,
      });
      setModalVisible(false);
      setNotes('');
      setCalories('');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to save workout.');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Only authorized users can delete logs.');
      return;
    }
    try {
      await remove(id);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not delete item.');
    }
  };

  const dietPlan = DIET_PLANS[activePerson]?.[selectedDay] || [];
  
  // Calculate dynamic calorie & protein targets
  const weight = parseFloat(weightState[activePerson]) || 0;
  const height = parseFloat(heightState[activePerson]) || 0;

  const targetProtein = Math.round(weight * (activePerson === 'Amit' ? 1.8 : 1.4));
  const bmr = useMemo(() => {
    if (activePerson === 'Amit') {
      return (10 * weight) + (6.25 * height) - (5 * 37) + 5;
    } else {
      return (10 * weight) + (6.25 * height) - (5 * 37) - 161;
    }
  }, [weight, height, activePerson]);

  const maintenance = Math.round(bmr * 1.375);
  const targetCalories = maintenance - 300;
  const waterGoal = activePerson === 'Amit' ? '3.5 L' : '2.5 L';

  const completedCount = useMemo(() => {
    return dietPlan.reduce((acc: number, _: any, idx: number) => acc + (tickedMeals[`${activePerson}-${selectedDay}-${idx}`] ? 1 : 0), 0);
  }, [dietPlan, tickedMeals, activePerson, selectedDay]);

  const toggleMeal = (idx: number) => {
    const key = `${activePerson}-${selectedDay}-${idx}`;
    setTickedMeals(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* User Selector Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.personBtn, activePerson === 'Amit' && styles.personBtnActive]}
          onPress={() => setActivePerson('Amit')}
        >
          <Text style={[styles.personBtnText, activePerson === 'Amit' && styles.personBtnTextActive]}>👔 Amit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.personBtn, activePerson === 'Sweta' && styles.personBtnActive]}
          onPress={() => setActivePerson('Sweta')}
        >
          <Text style={[styles.personBtnText, activePerson === 'Sweta' && styles.personBtnTextActive]}>💼 Sweta</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Calorie & Protein Targets Row */}
        <View style={styles.targetsRow}>
          <View style={[styles.targetCard, { backgroundColor: '#e3efe5', borderLeftColor: '#31553e' }]}>
            <Text style={styles.targetLabel}>Calorie Target</Text>
            <Text style={[styles.targetVal, { color: '#31553e' }]}>{targetCalories} kcal</Text>
            <Text style={styles.targetSub}>Deficit (Maint: {maintenance})</Text>
          </View>
          <View style={[styles.targetCard, { backgroundColor: '#fef3c7', borderLeftColor: '#b45309' }]}>
            <Text style={styles.targetLabel}>Protein Target</Text>
            <Text style={[styles.targetVal, { color: '#b45309' }]}>{targetProtein}g</Text>
            <Text style={styles.targetSub}>{activePerson === 'Amit' ? '1.8g/kg bodyweight' : '1.4g/kg bodyweight'}</Text>
          </View>
          <View style={[styles.targetCard, { backgroundColor: '#fde8df', borderLeftColor: '#c2644a' }]}>
            <Text style={styles.targetLabel}>Water Goal</Text>
            <Text style={[styles.targetVal, { color: '#c2644a' }]}>{waterGoal}</Text>
            <Text style={styles.targetSub}>Stay hydrated</Text>
          </View>
        </View>

        {/* Body Metrics inputs */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Stats & Body Metrics</Text>
          <View style={styles.inputRow}>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>Current Weight (kg)</Text>
              <TextInput
                style={styles.statsInput}
                keyboardType="numeric"
                value={weightState[activePerson]}
                onChangeText={(val) => setWeightState(prev => ({ ...prev, [activePerson]: val }))}
              />
            </View>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>Height (cm)</Text>
              <TextInput
                style={styles.statsInput}
                keyboardType="numeric"
                value={heightState[activePerson]}
                onChangeText={(val) => setHeightState(prev => ({ ...prev, [activePerson]: val }))}
              />
            </View>
          </View>
          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              <Text style={{ fontWeight: 'bold' }}>Muscle Building Tip: </Text>
              Hitting your {targetProtein}g protein goal is the absolute most important metric to build muscle at age 37. Recovery is key!
            </Text>
          </View>
        </View>

        {/* 4-Month Goal Projections */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>4-Month Weight Projection Goal</Text>
          <View style={styles.projectionGrid}>
            {PROJECTIONS[activePerson].map((proj, idx) => (
              <View key={idx} style={styles.projectionItem}>
                <Text style={styles.projectionWeek}>{proj.week}</Text>
                <Text style={styles.projectionVal}>{proj.weight} kg</Text>
              </View>
            ))}
          </View>
          {activePerson === 'Amit' && (
            <TouchableOpacity style={styles.roadmapBtn} onPress={() => setShowRoadmap(true)}>
              <Text style={styles.roadmapBtnText}>🗺️ View 6-Pack Roadmap Details</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Diet Plan Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>🥗 Meal & Diet Plan</Text>
            <Text style={styles.progressText}>
              ({completedCount}/{dietPlan.length} Done)
            </Text>
          </View>
          
          {/* Day Selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daySelector}>
            {WEEK_DAYS.map(day => (
              <TouchableOpacity
                key={day}
                style={[styles.dayBtn, selectedDay === day && styles.dayBtnActive]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.dayBtnText, selectedDay === day && styles.dayBtnTextActive]}>{day.slice(0, 3)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Meals list */}
          {dietPlan.map((meal: any, idx: number) => {
            const isDone = tickedMeals[`${activePerson}-${selectedDay}-${idx}`] || false;
            return (
              <TouchableOpacity
                key={`meal-${idx}`}
                style={[styles.mealRow, isDone && styles.mealRowDone]}
                onPress={() => toggleMeal(idx)}
              >
                <View style={[styles.mealCheckbox, isDone && styles.mealCheckboxChecked]}>
                  {isDone && <Text style={styles.mealCheckIcon}>✓</Text>}
                </View>
                <View style={styles.mealInfo}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.mealTime}>{meal.time}</Text>
                    <Text style={[styles.mealName, isDone && styles.mealNameDone]}>{meal.name}</Text>
                    {meal.protein ? (
                      <Text style={styles.mealProteinBadge}>{meal.protein}g Protein</Text>
                    ) : null}
                  </View>
                  <Text style={styles.mealDesc}>{meal.desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Workouts History */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>🏋️ Workout History</Text>
            {isAuthorized && (
              <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
                <Text style={styles.addBtnText}>+ Log</Text>
              </TouchableOpacity>
            )}
          </View>

          {sortedWorkouts.length === 0 ? (
            <Text style={styles.emptyText}>No workout logs for this month.</Text>
          ) : (
            sortedWorkouts.slice(0, 8).map((log: any) => (
              <View key={log.id} style={styles.logRow}>
                <View style={styles.logDetails}>
                  <Text style={styles.logType}>{log.type}</Text>
                  <Text style={styles.logMeta}>{log.duration} min • {log.calories || 0} kcal</Text>
                  {log.notes ? <Text style={styles.logNotes}>{log.notes}</Text> : null}
                </View>
                <View style={styles.logRight}>
                  <Text style={styles.logDate}>{log.date}</Text>
                  {isAuthorized && (
                    <TouchableOpacity onPress={() => handleDeleteWorkout(log.id)} style={styles.deleteBtn}>
                      <Text style={styles.deleteBtnText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Roadmap Modal */}
      <Modal visible={showRoadmap} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeading}>Roadmap to 76kg (6-Pack) 🗺️</Text>
              <TouchableOpacity onPress={() => setShowRoadmap(false)}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ gap: 12 }}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>⏱️ Timeframe: 4 to 5 Months (16 - 20 Weeks)</Text>
                <Text style={styles.infoText}>
                  A sustainable rate of fat loss is 0.5 kg to 0.75 kg per week.
                  {'\n'}• 9.7 kg loss target = ~13 to 19 weeks.
                  {'\n'}*Losing weight faster will burn muscle, ruining recomposition.*
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>🥗 Phase 1: Dynamic Deficit (Weeks 1 - 8)</Text>
                <Text style={styles.infoText}>
                  • Calorie deficit target of 300-400 calories.
                  {'\n'}• Keep protein strict at 120g to protect lean tissue.
                </Text>
              </View>
              
              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>🏋️ Phase 2: Hypertrophy & Density (Weeks 9 - 16)</Text>
                <Text style={styles.infoText}>
                  • Focus on strength progress & progressive overload.
                  {'\n'}• Add core hypertrophy movements 3x/week.
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Workout Log Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Log Workout</Text>

            <Text style={styles.fieldLabel}>Workout Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeSelector}>
              {WORKOUT_TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, workoutType === t && styles.typeBtnActive]}
                  onPress={() => setWorkoutType(t)}
                >
                  <Text style={[styles.typeBtnText, workoutType === t && styles.typeBtnTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              style={styles.modalInput}
              placeholder="Duration (minutes)"
              keyboardType="numeric"
              value={duration}
              onChangeText={setDuration}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Calories burned (kcal)"
              keyboardType="numeric"
              value={calories}
              onChangeText={setCalories}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Workout notes (e.g. Legs, sets)"
              value={notes}
              onChangeText={setNotes}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date (YYYY-MM-DD)"
              value={date}
              onChangeText={setDate}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={handleAddWorkout}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4efe7',
  },
  header: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(61, 63, 52, 0.1)',
  },
  personBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f4efe7',
  },
  personBtnActive: {
    backgroundColor: '#196c6c',
  },
  personBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  personBtnTextActive: {
    color: '#fff',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  targetsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  targetCard: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
  },
  targetLabel: {
    fontSize: 9,
    color: '#5f665f',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  targetVal: {
    fontSize: 14,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  targetSub: {
    fontSize: 8,
    color: '#5f665f',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputCol: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5f665f',
    marginBottom: 6,
  },
  statsInput: {
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    backgroundColor: '#f4efe7',
  },
  tipBox: {
    backgroundColor: '#e3efe5',
    padding: 10,
    borderRadius: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#31553e',
    lineHeight: 16,
  },
  projectionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f4efe7',
    padding: 10,
    borderRadius: 8,
  },
  projectionItem: {
    alignItems: 'center',
  },
  projectionWeek: {
    fontSize: 9,
    fontWeight: '700',
    color: '#5f665f',
  },
  projectionVal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1d2a24',
    marginTop: 2,
  },
  roadmapBtn: {
    backgroundColor: '#1d2a24',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  roadmapBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#196c6c',
  },
  daySelector: {
    gap: 8,
    paddingVertical: 4,
  },
  dayBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f4efe7',
  },
  dayBtnActive: {
    backgroundColor: '#196c6c',
  },
  dayBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1d2a24',
  },
  dayBtnTextActive: {
    color: '#fff',
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    backgroundColor: '#f9f9f9',
  },
  mealRowDone: {
    backgroundColor: '#e3efe5',
    borderColor: '#31553e',
  },
  mealCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(61, 63, 52, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  mealCheckboxChecked: {
    backgroundColor: '#31553e',
    borderColor: '#31553e',
  },
  mealCheckIcon: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  mealInfo: {
    flex: 1,
  },
  mealTime: {
    fontSize: 10,
    color: '#5f665f',
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: '600',
  },
  mealName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  mealNameDone: {
    textDecorationLine: 'line-through',
    color: '#5f665f',
  },
  mealProteinBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mealDesc: {
    fontSize: 12,
    color: '#5f665f',
    marginTop: 4,
  },
  addBtn: {
    backgroundColor: '#196c6c',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    color: '#5f665f',
    textAlign: 'center',
    paddingVertical: 12,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
  },
  logDetails: {
    flex: 1,
    gap: 2,
  },
  logType: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1d2a24',
  },
  logMeta: {
    fontSize: 11,
    color: '#5f665f',
  },
  logNotes: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#7f857f',
    marginTop: 2,
  },
  logRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  logDate: {
    fontSize: 11,
    color: '#5f665f',
  },
  deleteBtn: {
    padding: 4,
    backgroundColor: '#fde8ef',
    borderRadius: 4,
  },
  deleteBtnText: {
    color: '#c24a6b',
    fontSize: 11,
    fontWeight: 'bold',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
    paddingBottom: 8,
  },
  modalHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  closeBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5f665f',
    paddingHorizontal: 8,
  },
  infoBlock: {
    backgroundColor: '#f4efe7',
    padding: 12,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#196c6c',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#5f665f',
    lineHeight: 16,
  },
  modalHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1d2a24',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5f665f',
    textTransform: 'uppercase',
  },
  typeSelector: {
    gap: 6,
    paddingBottom: 8,
  },
  typeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f4efe7',
  },
  typeBtnActive: {
    backgroundColor: '#196c6c',
  },
  typeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1d2a24',
  },
  typeBtnTextActive: {
    color: '#fff',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#f4efe7',
  },
  cancelBtnText: {
    color: '#1d2a24',
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: '#196c6c',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
});
