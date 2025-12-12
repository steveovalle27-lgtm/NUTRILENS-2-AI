export interface UserProfile {
  name: string;
  email: string;
  age: number;
  weight: number;
  height: number;
  gender: 'Masculino' | 'Femenino' | 'Otro';
  activityLevel: 'Sedentario' | 'Ligero' | 'Moderado' | 'Activo' | 'Muy activo';
  goal: 'Comer saludable' | 'Perder peso' | 'Ganar músculo' | 'Mantenimiento';
  dietaryRestrictions: string;
  streak: number;
}

export interface MealLog {
  id: string;
  timestamp: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl?: string;
  analysis?: string;
}

export interface ChartPayload {
  title: string;
  data: { name: string; value: number; fill?: string }[];
  yLabel: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string; // Can be text or JSON string for charts
  type: 'text' | 'chart';
  chartData?: ChartPayload;
  timestamp: number;
}

export interface StoredMealPlan {
  id: string;
  type: 'daily' | 'weekly';
  content: string;
  timestamp: number;
}

export enum Page {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  LOG_FOOD = 'LOG_FOOD',
  PLANNER = 'PLANNER',
  CHAT = 'CHAT',
  PROFILE = 'PROFILE',
}

export interface ChartData {
  name: string;
  calories: number;
  protein: number;
}