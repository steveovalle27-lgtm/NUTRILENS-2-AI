import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Flame, Droplets, Beef, TrendingUp, ArrowRight, Camera } from 'lucide-react';
import { UserProfile, MealLog, ChartData, Page } from '../types';

interface DashboardProps {
  user: UserProfile;
  mealLogs: MealLog[];
  setPage: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, mealLogs, setPage }) => {
  // Mock data calculations
  const totalCalories = mealLogs.filter(m => {
    const today = new Date().setHours(0,0,0,0);
    return m.timestamp >= today;
  }).reduce((acc, curr) => acc + curr.calories, 0);

  const totalProtein = mealLogs.filter(m => {
     const today = new Date().setHours(0,0,0,0);
     return m.timestamp >= today;
  }).reduce((acc, curr) => acc + curr.protein, 0);

  const calorieGoal = 2200;
  const proteinGoal = 150;
  
  // Mock weekly data
  const data: ChartData[] = [
    { name: 'Lun', calories: 1800, protein: 120 },
    { name: 'Mar', calories: 2100, protein: 140 },
    { name: 'Mié', calories: 1950, protein: 130 },
    { name: 'Jue', calories: 2300, protein: 145 },
    { name: 'Vie', calories: 2000, protein: 125 },
    { name: 'Sáb', calories: 2500, protein: 110 },
    { name: 'Dom', calories: 2100, protein: 135 },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">¡Hola, {user.name.split(' ')[0]}! 👋</h1>
          <p className="text-gray-400">Aquí tienes tu resumen nutricional de hoy.</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-magenta-500 px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-orange-500/20">
          <Flame size={18} className="text-white" fill="currentColor" />
          <span className="text-white font-bold text-sm">Racha de {user.streak} días</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={<Flame className="text-orange-400" />}
          title="Calorías Hoy"
          value={`${totalCalories} kcal`}
          subtitle={`${Math.max(0, calorieGoal - totalCalories)} restantes`}
          color="bg-orange-400/10"
          textColor="text-orange-400"
        />
        <MetricCard 
          icon={<Beef className="text-red-400" />}
          title="Proteína"
          value={`${totalProtein}g`}
          subtitle={`Meta: ${proteinGoal}g`}
          color="bg-red-400/10"
          textColor="text-red-400"
        />
        <MetricCard 
          icon={<Droplets className="text-blue-400" />}
          title="Hidratación"
          value="1.8L"
          subtitle="72% del objetivo"
          color="bg-blue-400/10"
          textColor="text-blue-400"
        />
        <MetricCard 
          icon={<TrendingUp className="text-mint-400" />}
          title="Análisis Semanal"
          value="24"
          subtitle="Comidas analizadas"
          color="bg-mint-400/10"
          textColor="text-mint-400"
        />
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-navy-800 to-navy-900 border border-white/5 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-mint-400/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-mint-400/10 transition-colors duration-500"></div>
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 bg-mint-400/20 rounded-2xl flex items-center justify-center text-mint-400 shadow-lg shadow-mint-400/10">
            <Camera size={40} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">¿Listo para analizar?</h2>
            <p className="text-gray-400 max-w-md">
              Presiona el botón para subir una foto de tu comida y deja que la IA detecte ingredientes y calcule macros.
            </p>
          </div>
        </div>
        <button 
          onClick={() => setPage(Page.LOG_FOOD)}
          className="relative z-10 bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold px-8 py-4 rounded-xl shadow-lg shadow-mint-400/20 flex items-center gap-2 transition-all hover:scale-105"
        >
          <span>Empezar a Analizar</span>
          <ArrowRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5">
          <h3 className="text-xl font-bold text-white mb-6">Actividad Semanal</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1b2e', border: '1px solid #3dd598', borderRadius: '8px', color: '#fff' }}
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                />
                <Bar dataKey="calories" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#3dd598" fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent History */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-6">Historial Reciente</h3>
          <div className="flex-1 overflow-y-auto space-y-4 max-h-[300px] pr-2">
            {mealLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 gap-2">
                <div className="p-3 rounded-full bg-white/5">
                  <Camera size={24} className="opacity-50" />
                </div>
                <p>No hay comidas registradas.<br/>¡Analiza una para empezar!</p>
              </div>
            ) : (
              mealLogs.slice().reverse().map((log) => (
                <div key={log.id} className="p-3 bg-white/5 rounded-xl flex gap-3 hover:bg-white/10 transition-colors">
                  {log.imageUrl ? (
                    <img src={log.imageUrl} alt={log.name} className="w-12 h-12 rounded-lg object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-navy-800 flex items-center justify-center">
                      <Beef size={20} className="text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{log.name}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {log.calories} kcal
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, title, value, subtitle, color, textColor }: any) => (
  <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
    <div className={`absolute top-4 right-4 p-3 rounded-xl ${color}`}>
      {icon}
    </div>
    <div className="mt-8">
      <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
      <p className={`text-xs ${textColor} font-medium`}>{subtitle}</p>
    </div>
  </div>
);

export default Dashboard;