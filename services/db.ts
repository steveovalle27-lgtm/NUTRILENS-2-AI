import { UserProfile, MealLog, ChatMessage, StoredMealPlan } from "../types";

const KEYS = {
  USER: 'nutrilens_user',
  LOGS: 'nutrilens_logs',
  CHAT: 'nutrilens_chat',
  PLANS: 'nutrilens_plans'
};

export const db = {
  // User Profile
  saveUser: (user: UserProfile) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  getUser: (): UserProfile | null => {
    const data = localStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  clearUser: () => {
    localStorage.removeItem(KEYS.USER);
  },

  // Meal Logs
  saveLog: (log: MealLog) => {
    const logs = db.getLogs();
    logs.push(log);
    localStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
  },
  getLogs: (): MealLog[] => {
    const data = localStorage.getItem(KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  },

  // Chat History
  saveMessage: (message: ChatMessage) => {
    const history = db.getChatHistory();
    history.push(message);
    localStorage.setItem(KEYS.CHAT, JSON.stringify(history));
  },
  getChatHistory: (): ChatMessage[] => {
    const data = localStorage.getItem(KEYS.CHAT);
    return data ? JSON.parse(data) : [];
  },
  clearChat: () => {
    localStorage.removeItem(KEYS.CHAT);
  },

  // Meal Plans
  savePlan: (plan: StoredMealPlan) => {
    // Only keep the latest plan for simplicity, or extend to array
    localStorage.setItem(KEYS.PLANS, JSON.stringify(plan));
  },
  getLatestPlan: (): StoredMealPlan | null => {
    const data = localStorage.getItem(KEYS.PLANS);
    return data ? JSON.parse(data) : null;
  }
};