import React, { useState } from 'react';
import { Camera, Brain, Users, Microscope, Check } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('demo@nutrilens.ai');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const defaultUser: UserProfile = {
        name: isLogin ? 'Usuario Demo' : 'Nuevo Usuario',
        email: email,
        age: 28,
        weight: 70,
        height: 175,
        gender: 'Masculino',
        activityLevel: 'Moderado',
        goal: 'Comer saludable',
        dietaryRestrictions: '',
        streak: 5,
      };
      onLogin(defaultUser);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-navy-900 flex text-white font-sans">
      {/* Left Branding Section */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 bg-navy-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
           <div className="absolute top-[-20%] left-[-20%] w-[500px] h-[500px] bg-mint-400/20 rounded-full blur-[120px]"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-magenta-500/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-mint-400 to-emerald-600 flex items-center justify-center">
              <Camera className="text-navy-900" size={28} />
            </div>
            <span className="text-2xl font-bold tracking-tight">NutriLens AI</span>
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Tu nutricionista personal <span className="text-mint-400">potenciado por IA</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-md">
            Transforma tu alimentación con análisis instantáneo de comidas y planes personalizados.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4 p-4 glass-panel rounded-xl">
            <div className="w-10 h-10 rounded-full bg-mint-400/20 flex items-center justify-center text-mint-400">
              <Brain size={20} />
            </div>
            <div>
              <h3 className="font-semibold">Análisis Avanzado con IA</h3>
              <p className="text-sm text-gray-400">Reconocimiento preciso de calorías y nutrientes</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 glass-panel rounded-xl">
            <div className="w-10 h-10 rounded-full bg-magenta-500/20 flex items-center justify-center text-magenta-500">
              <Users size={20} />
            </div>
            <div>
              <h3 className="font-semibold">Feedback Profesional</h3>
              <p className="text-sm text-gray-400">Consejos adaptados a tus objetivos</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 glass-panel rounded-xl">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
              <Microscope size={20} />
            </div>
            <div>
              <h3 className="font-semibold">Datos Científicos</h3>
              <p className="text-sm text-gray-400">Basado en nutrición clínica y datos reales</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-gray-500">
          © 2024 NutriLens AI. Todos los derechos reservados.
        </div>
      </div>

      {/* Right Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-mint-400 flex items-center justify-center">
              <Camera className="text-navy-900" size={24} />
            </div>
            <span className="text-xl font-bold">NutriLens AI</span>
          </div>

          <div className="bg-navy-800 p-1 rounded-2xl flex mb-8">
            <button
              className={`flex-1 py-3 text-sm font-medium rounded-xl transition-all ${
                isLogin ? 'bg-navy-900 shadow-lg text-white' : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setIsLogin(true)}
            >
              Iniciar Sesión
            </button>
            <button
              className={`flex-1 py-3 text-sm font-medium rounded-xl transition-all ${
                !isLogin ? 'bg-navy-900 shadow-lg text-white' : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setIsLogin(false)}
            >
              Registrarse
            </button>
          </div>

          <h2 className="text-2xl font-bold mb-2 text-center">
            {isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}
          </h2>
          <p className="text-gray-400 text-center mb-8">
            {isLogin ? 'Ingresa tus credenciales para continuar' : 'Comienza tu viaje saludable hoy'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400 transition-colors"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400 transition-colors"
                placeholder="••••••••"
              />
            </div>

            {isLogin && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="w-4 h-4 rounded border border-gray-600 bg-navy-900 flex items-center justify-center">
                    <Check size={12} className="text-mint-400" />
                  </div>
                  <span className="text-gray-400">Recordarme</span>
                </label>
                <a href="#" className="text-mint-400 hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-mint-400 hover:bg-mint-500 text-navy-900 font-bold py-3 rounded-xl transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Procesando...' : (isLogin ? 'Iniciar Sesión' : 'Crear Cuenta')}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-navy-900 text-gray-500">O continúa con</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <button type="button" className="flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 border border-gray-700 rounded-xl py-2.5 transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                <span className="text-gray-300">Google</span>
              </button>
              <button type="button" className="flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 border border-gray-700 rounded-xl py-2.5 transition-colors">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                <span className="text-gray-300">GitHub</span>
              </button>
            </div>
          </div>
          <p className="mt-8 text-xs text-center text-gray-500">
             Al continuar, aceptas nuestra Política de Privacidad y Términos de Servicio.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;