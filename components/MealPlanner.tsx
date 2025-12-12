import React, { useState, useEffect } from 'react';
import { Calendar, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { UserProfile } from '../types';
import { generateMealPlan } from '../services/geminiService';
import { db } from '../services/db';

interface MealPlannerProps {
  user: UserProfile;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ user }) => {
  const [planType, setPlanType] = useState<'daily' | 'weekly'>('daily');
  const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Load existing plan
    const savedPlan = db.getLatestPlan();
    if (savedPlan) {
      setGeneratedPlan(savedPlan.content);
      setPlanType(savedPlan.type);
    }
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedPlan(null);
    try {
      const planContent = await generateMealPlan(planType, user);
      setGeneratedPlan(planContent);
      
      // Save to DB
      db.savePlan({
        id: Date.now().toString(),
        type: planType,
        content: planContent,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error(error);
      alert("Error generando el plan.");
    } finally {
      setIsGenerating(false);
    }
  };

  const parseInlineStyles = (text: string) => {
    // Splits text by bold markers **text**
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      
      if (!trimmed) return <div key={i} className="h-3" />; // Spacer

      // Horizontal Rule
      if (trimmed === '---' || trimmed === '___') {
        return <hr key={i} className="border-white/10 my-6" />;
      }

      // H2 Header (## Title)
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={i} className="text-2xl font-bold text-mint-400 mt-6 mb-4 flex items-center gap-2">
            {trimmed.replace(/^## /, '')}
          </h2>
        );
      }

      // H3 Header (### Title)
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={i} className="text-xl font-bold text-white mt-6 mb-3 uppercase tracking-wide border-l-4 border-mint-400 pl-3 bg-white/5 py-1 rounded-r-lg">
            {trimmed.replace(/^### /, '')}
          </h3>
        );
      }

      // List Item (- Item)
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={i} className="flex gap-3 ml-2 mb-2 group hover:bg-white/5 p-1 rounded-lg transition-colors">
            <span className="text-mint-400 mt-1.5">•</span>
            <p className="text-gray-300 leading-relaxed text-sm md:text-base">
              {parseInlineStyles(trimmed.substring(2))}
            </p>
          </div>
        );
      }

      // Standard Paragraph
      return (
        <p key={i} className="text-gray-300 leading-relaxed mb-1 text-sm md:text-base">
          {parseInlineStyles(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Planificador de Comidas</h1>
          <p className="text-gray-400">Genera un plan personalizado basado en tu perfil.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 h-fit">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Sparkles className="text-yellow-400" size={20} />
            Configuración
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-3">Duración del Plan</label>
              <div className="flex bg-navy-900 rounded-xl p-1 border border-white/10">
                <button
                  onClick={() => setPlanType('daily')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                    planType === 'daily' ? 'bg-mint-400 text-navy-900 shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Diario
                </button>
                <button
                  onClick={() => setPlanType('weekly')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                    planType === 'weekly' ? 'bg-mint-400 text-navy-900 shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Semanal
                </button>
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2">Objetivo Actual</p>
              <p className="text-white font-medium">{user.goal}</p>
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold py-3 rounded-xl shadow-lg shadow-mint-400/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              {isGenerating ? 'Generando...' : 'Generar Nuevo Plan'}
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-2">
          {!generatedPlan && !isGenerating ? (
            <div className="glass-panel rounded-2xl border-2 border-dashed border-white/10 h-[400px] flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-navy-800 rounded-full flex items-center justify-center mb-6 shadow-xl">
                <Calendar size={40} className="text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-300 mb-2">Tu plan aparecerá aquí</h3>
              <p className="text-gray-500 max-w-xs">
                Selecciona la duración y presiona "Generar Plan" para que la IA cree tu menú ideal.
              </p>
            </div>
          ) : isGenerating ? (
            <div className="glass-panel rounded-2xl border border-white/5 h-[400px] flex flex-col items-center justify-center">
              <Loader2 size={48} className="text-mint-400 animate-spin mb-4" />
              <p className="text-white font-medium">NutriLens está diseñando tu menú...</p>
              <p className="text-gray-500 text-sm mt-2">Calculando macros y seleccionando ingredientes</p>
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl border border-white/5 animate-fade-in shadow-2xl">
              <div className="prose prose-invert max-w-none">
                {renderContent(generatedPlan)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;