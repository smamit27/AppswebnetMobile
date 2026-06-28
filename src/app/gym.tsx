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

export default function GymScreen() {
  const { user, isAuthorized } = useAuth();
  const [activePerson, setActivePerson] = useState<'Amit' | 'Sweta'>('Amit');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states for adding workout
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

  const dietPlan = DIET_PLANS[activePerson]?.[selectedDay] || DIET_PLANS[activePerson]?.['Monday'] || [];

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
        {/* Streak & Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.streakTitle}>🔥 Workout Streak</Text>
          <Text style={styles.streakCount}>{items.length > 0 ? 'Active' : 'No logs yet'}</Text>
          <Text style={styles.streakSub}>{items.length} total logged sessions</Text>
        </View>

        {/* Diet Plan Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🥗 Meal & Diet Plan</Text>
          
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
          {dietPlan.map((meal: any, idx: number) => (
            <View key={`meal-${idx}`} style={styles.mealRow}>
              <Text style={styles.mealTime}>{meal.time}</Text>
              <View style={styles.mealDetails}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealDesc}>{meal.desc}</Text>
              </View>
              {meal.protein && (
                <View style={styles.proteinBadge}>
                  <Text style={styles.proteinText}>{meal.protein}g P</Text>
                </View>
              )}
            </View>
          ))}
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

      {/* Add Workout Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Log Gym Workout</Text>

            <Text style={styles.fieldLabel}>Workout Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeSelector}>
              {WORKOUT_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, workoutType === type && styles.typeBtnActive]}
                  onPress={() => setWorkoutType(type)}
                >
                  <Text style={[styles.typeBtnText, workoutType === type && styles.typeBtnTextActive]}>{type}</Text>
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
              placeholder="Date (YYYY-MM-DD)"
              value={date}
              onChangeText={setDate}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Notes / exercises completed"
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={handleAddWorkout}>
                <Text style={styles.saveBtnText}>Save Log</Text>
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
    fontSize: 14,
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
  statsCard: {
    backgroundColor: '#31553e',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  streakTitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  streakCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 4,
  },
  streakSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  daySelector: {
    gap: 6,
    paddingVertical: 6,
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
    gap: 8,
  },
  mealTime: {
    fontSize: 11,
    fontWeight: '700',
    color: '#c2644a',
    width: 65,
  },
  mealDetails: {
    flex: 1,
  },
  mealName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  mealDesc: {
    fontSize: 11,
    color: '#5f665f',
    marginTop: 2,
  },
  proteinBadge: {
    backgroundColor: '#e3efe5',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  proteinText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#31553e',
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
