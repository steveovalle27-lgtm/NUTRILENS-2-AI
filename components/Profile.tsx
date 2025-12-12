import React, { useState } from 'react';
import { User, Save, CheckCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileProps {
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [formData, setFormData] = useState<UserProfile>(user);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <h1 className="text-3xl font-bold text-white mb-8">Mi Perfil</h1>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-2xl border border-white/5 space-y-8">
        
        {/* Personal Info */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white border-b border-white/10 pb-2 flex items-center gap-2">
            <User size={20} className="text-mint-400" />
            Información Personal
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Nombre Completo</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Objetivo Principal</label>
              <select
                value={formData.goal}
                onChange={(e) => setFormData({...formData, goal: e.target.value as any})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              >
                <option value="Comer saludable">Comer más saludable</option>
                <option value="Perder peso">Perder peso</option>
                <option value="Ganar músculo">Ganar músculo</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Edad</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: Number(e.target.value)})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Peso (kg)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: Number(e.target.value)})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Altura (cm)</label>
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({...formData, height: Number(e.target.value)})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Género</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value as any})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              >
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Nivel de Actividad</label>
              <select
                value={formData.activityLevel}
                onChange={(e) => setFormData({...formData, activityLevel: e.target.value as any})}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              >
                <option value="Sedentario">Sedentario</option>
                <option value="Ligero">Ligero</option>
                <option value="Moderado">Moderado</option>
                <option value="Activo">Activo</option>
                <option value="Muy activo">Muy activo</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dietary Info */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white border-b border-white/10 pb-2">Preferencias Dietéticas</h2>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Restricciones y Preferencias</label>
            <textarea
              rows={4}
              value={formData.dietaryRestrictions}
              onChange={(e) => setFormData({...formData, dietaryRestrictions: e.target.value})}
              className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400"
              placeholder="Ej: Intolerancia a la lactosa, vegetariano, alergia a mariscos..."
            />
          </div>
        </div>

        <div className="pt-4 flex items-center gap-4">
          <button
            type="submit"
            className="bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold px-8 py-3 rounded-xl shadow-lg shadow-mint-400/20 transition-all flex items-center gap-2"
          >
            <Save size={20} /> Guardar Cambios
          </button>
          {isSaved && (
            <span className="text-mint-400 flex items-center gap-2 text-sm font-medium animate-fade-in">
              <CheckCircle size={18} /> ¡Guardado correctamente!
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default Profile;