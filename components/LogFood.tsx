import React, { useState, useRef } from 'react';
import { UploadCloud, Camera, Check, Plus, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { analyzeFoodImage } from '../services/geminiService';
import { UserProfile, MealLog } from '../types';

interface LogFoodProps {
  user: UserProfile;
  addMealLog: (log: MealLog) => void;
}

const LogFood: React.FC<LogFoodProps> = ({ user, addMealLog }) => {
  const [activeTab, setActiveTab] = useState<'image' | 'manual'>('image');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual Form State
  const [manualForm, setManualForm] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: ''
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    
    try {
      // Remove data:image/png;base64, prefix
      const base64Data = selectedImage.split(',')[1];
      const mimeType = selectedImage.split(';')[0].split(':')[1];
      
      const jsonString = await analyzeFoodImage(base64Data, mimeType, user);
      
      // Attempt to clean markdown json blocks if Gemini adds them
      const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
      
      let parsed;
      try {
        parsed = JSON.parse(cleanJson);
      } catch (e) {
        // Fallback for non-json response
        parsed = {
          name: "Comida analizada",
          calories: 0,
          protein: 0,
          carbs: 0,
          fats: 0,
          analysis: jsonString
        };
      }
      setAnalysisResult(parsed);
    } catch (error) {
      console.error(error);
      alert("Hubo un error analizando la imagen.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveMeal = () => {
    const newLog: MealLog = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      name: activeTab === 'image' ? (analysisResult?.name || 'Comida') : manualForm.name,
      calories: activeTab === 'image' ? (analysisResult?.calories || 0) : Number(manualForm.calories),
      protein: activeTab === 'image' ? (analysisResult?.protein || 0) : Number(manualForm.protein),
      carbs: activeTab === 'image' ? (analysisResult?.carbs || 0) : Number(manualForm.carbs),
      fats: activeTab === 'image' ? (analysisResult?.fats || 0) : Number(manualForm.fats),
      imageUrl: selectedImage || undefined,
      analysis: activeTab === 'image' ? (analysisResult?.analysis) : undefined
    };
    addMealLog(newLog);
    // Reset state
    setSelectedImage(null);
    setAnalysisResult(null);
    setManualForm({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    alert("¡Comida registrada con éxito!");
  };

  // Prepare chart data if result exists
  const macroData = analysisResult ? [
    { name: 'Proteínas', value: Number(analysisResult.protein), fill: '#3dd598' }, // Mint
    { name: 'Carbs', value: Number(analysisResult.carbs), fill: '#facc15' },    // Yellow
    { name: 'Grasas', value: Number(analysisResult.fats), fill: '#ef4444' },     // Red
  ] : [];

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <h1 className="text-3xl font-bold text-white mb-6">Registrar Comida</h1>
      
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        {/* Tabs */}
        <div className="flex border-b border-white/5">
          <button
            onClick={() => setActiveTab('image')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'image' 
                ? 'bg-mint-400/10 text-mint-400 border-b-2 border-mint-400' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            📷 Analizar Imagen
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'manual' 
                ? 'bg-mint-400/10 text-mint-400 border-b-2 border-mint-400' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            ✏️ Entrada Manual
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'image' ? (
            <div className="space-y-8">
              {!selectedImage ? (
                <div 
                  onClick={triggerFileSelect}
                  className="border-2 border-dashed border-gray-600 rounded-2xl h-64 flex flex-col items-center justify-center cursor-pointer hover:border-mint-400 hover:bg-mint-400/5 transition-all group"
                >
                  <div className="w-16 h-16 bg-navy-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                    <UploadCloud className="text-mint-400" size={32} />
                  </div>
                  <p className="text-lg text-white font-medium mb-1">Arrastra tu imagen aquí</p>
                  <p className="text-gray-500 text-sm">o haz clic para seleccionar</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileSelect}
                  />
                </div>
              ) : (
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-1/2">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                       <img src={selectedImage} alt="Selected" className="w-full h-auto object-cover" />
                       <button 
                          onClick={() => { setSelectedImage(null); setAnalysisResult(null); }}
                          className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-full hover:bg-red-500 transition-colors"
                       >
                         ✕
                       </button>
                    </div>
                  </div>
                  
                  <div className="w-full md:w-1/2 flex flex-col justify-center">
                    {!analysisResult ? (
                      <div className="text-center">
                        <button
                          onClick={handleAnalyze}
                          disabled={isAnalyzing}
                          className="bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold py-3 px-8 rounded-xl shadow-lg shadow-mint-400/20 disabled:opacity-50 flex items-center gap-2 mx-auto"
                        >
                          {isAnalyzing ? <><Loader2 className="animate-spin" /> Analizando...</> : '✨ Analizar Comida'}
                        </button>
                        <p className="text-gray-500 text-sm mt-4">
                          Nuestra IA identificará los ingredientes y calculará los valores nutricionales.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-6 animate-fade-in">
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-1">{analysisResult.name}</h3>
                          <p className="text-mint-400 font-medium">Análisis completado</p>
                        </div>
                        
                        {/* Macro Visual Distribution */}
                        <div className="h-48 w-full bg-navy-900/50 rounded-xl border border-white/5 relative">
                           <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={macroData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={40}
                                  outerRadius={60}
                                  paddingAngle={5}
                                  dataKey="value"
                                >
                                  {macroData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                                  ))}
                                </Pie>
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#1a1b2e', border: '1px solid #3dd598', borderRadius: '8px', color: '#fff' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                              </PieChart>
                           </ResponsiveContainer>
                           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                              <span className="text-lg font-bold text-white">{analysisResult.calories}</span>
                              <span className="block text-xs text-gray-400">kcal</span>
                           </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-navy-900 p-2 rounded-lg border border-white/5 text-center">
                            <p className="text-gray-400 text-[10px] uppercase font-bold">Proteína</p>
                            <p className="text-lg font-bold text-white">{analysisResult.protein}g</p>
                          </div>
                          <div className="bg-navy-900 p-2 rounded-lg border border-white/5 text-center">
                            <p className="text-gray-400 text-[10px] uppercase font-bold">Carbs</p>
                            <p className="text-lg font-bold text-white">{analysisResult.carbs}g</p>
                          </div>
                          <div className="bg-navy-900 p-2 rounded-lg border border-white/5 text-center">
                            <p className="text-gray-400 text-[10px] uppercase font-bold">Grasas</p>
                            <p className="text-lg font-bold text-white">{analysisResult.fats}g</p>
                          </div>
                        </div>

                        {analysisResult.analysis && (
                          <div className="bg-navy-900/50 p-4 rounded-xl border border-white/5 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
                             {typeof analysisResult.analysis === 'string' ? analysisResult.analysis : 'Comida registrada'}
                          </div>
                        )}

                        <button
                          onClick={handleSaveMeal}
                          className="w-full bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold py-3 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                        >
                          <Check size={20} /> Guardar Registro
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-xl mx-auto space-y-6">
               <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Nombre de la Comida</label>
                <input
                  type="text"
                  value={manualForm.name}
                  onChange={(e) => setManualForm({...manualForm, name: e.target.value})}
                  className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400 transition-colors"
                  placeholder="Ej: Pollo a la plancha con ensalada"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Calorías</label>
                  <input
                    type="number"
                    value={manualForm.calories}
                    onChange={(e) => setManualForm({...manualForm, calories: e.target.value})}
                    className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Proteínas (g)</label>
                  <input
                    type="number"
                    value={manualForm.protein}
                    onChange={(e) => setManualForm({...manualForm, protein: e.target.value})}
                    className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Carbohidratos (g)</label>
                  <input
                    type="number"
                    value={manualForm.carbs}
                    onChange={(e) => setManualForm({...manualForm, carbs: e.target.value})}
                    className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Grasas (g)</label>
                  <input
                    type="number"
                    value={manualForm.fats}
                    onChange={(e) => setManualForm({...manualForm, fats: e.target.value})}
                    className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
                    placeholder="0"
                  />
                </div>
              </div>
              <button
                onClick={handleSaveMeal}
                className="w-full bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold py-3 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 mt-4"
              >
                <Plus size={20} /> Añadir Manualmente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogFood;