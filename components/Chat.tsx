import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { UserProfile, ChatMessage } from '../types';
import { chatWithNutriLens } from '../services/geminiService';
import { db } from '../services/db';

interface ChatProps {
  user: UserProfile;
}

const Chat: React.FC<ChatProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    const history = db.getChatHistory();
    if (history.length > 0) {
      setMessages(history);
    } else {
      const initialMsg: ChatMessage = {
        id: 'init',
        role: 'model',
        content: `👋 **¡Hola ${user.name.split(' ')[0]}!**\n\nSoy tu nutricionista personal especializado en cocina **Ayacuchana** 🇵🇪.\n\nEstoy aquí para:\n• Analizar tus platos.\n• Calcular tus macros.\n• Crear planes deliciosos y saludables.\n\n**¿En qué puedo ayudarte hoy?**`,
        type: 'text',
        timestamp: Date.now()
      };
      setMessages([initialMsg]);
      db.saveMessage(initialMsg);
    }
  }, [user.name]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      type: 'text',
      timestamp: Date.now()
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    db.saveMessage(userMessage); // Save to DB
    setInputText('');
    setIsLoading(true);

    try {
      const logs = db.getLogs(); // Get logs to pass as context
      
      // Pass text-only history to API
      const apiHistory = newHistory.map(m => ({ 
        role: m.role, 
        text: m.type === 'chart' ? 'Mostré un gráfico visual.' : m.content 
      }));

      const responseText = await chatWithNutriLens(userMessage.content, apiHistory, user, logs);

      // Check if response is JSON (Chart)
      let botMessage: ChatMessage;
      let isChart = false;
      let chartData = undefined;
      let content = responseText;

      try {
        // Find JSON object if mixed with text (basic extraction)
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const potentialJson = jsonMatch ? jsonMatch[0] : responseText;
        
        const parsed = JSON.parse(potentialJson);
        if (parsed.type === 'chart' && parsed.data) {
          isChart = true;
          chartData = parsed;
          content = parsed.text || "Aquí tienes el análisis visual solicitado.";
        }
      } catch (e) {
        // Not JSON, assume text
      }

      botMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: content,
        type: isChart ? 'chart' : 'text',
        chartData: chartData,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMessage]);
      db.saveMessage(botMessage); // Save to DB

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatText = (text: string) => {
    // Basic Markdown formatting helper
    return text.split('\n').map((line, i) => {
      // Headers
      if (line.startsWith('##')) {
        return <h3 key={i} className="text-lg font-bold text-mint-400 mt-4 mb-2">{line.replace(/##/g, '').trim()}</h3>;
      }
      if (line.startsWith('#')) {
         return <h2 key={i} className="text-xl font-bold text-white mt-4 mb-2">{line.replace(/#/g, '').trim()}</h2>;
      }
      
      // List items
      if (line.trim().startsWith('•') || line.trim().startsWith('- ')) {
        const content = line.trim().substring(1).trim();
        return (
          <div key={i} className="flex gap-2 ml-2 mb-1">
             <span className="text-mint-400">•</span>
             <span className="text-gray-200">
               {content.split(/(\*\*.*?\*\*)/).map((part, j) => 
                  part.startsWith('**') && part.endsWith('**') 
                    ? <strong key={j} className="text-white font-semibold">{part.slice(2, -2)}</strong> 
                    : part
               )}
             </span>
          </div>
        );
      }

      // Standard paragraph with bolding support
      if (line.trim() === '') return <br key={i} />;
      
      return (
        <p key={i} className="mb-1 text-gray-200 leading-relaxed">
          {line.split(/(\*\*.*?\*\*)/).map((part, j) => 
            part.startsWith('**') && part.endsWith('**') 
              ? <strong key={j} className="text-white font-semibold">{part.slice(2, -2)}</strong> 
              : part
          )}
        </p>
      );
    });
  };

  const renderChart = (data: any) => {
    if (!data || !data.data) return null;

    const isPie = data.chartType === 'pie';

    return (
      <div className="mt-4 mb-4 w-full h-72 bg-navy-900/50 rounded-xl p-4 border border-white/10 shadow-lg">
        <p className="text-center text-sm font-bold text-mint-400 mb-2 uppercase tracking-wider">{data.title}</p>
        <ResponsiveContainer width="100%" height="90%">
          {isPie ? (
            <PieChart>
              <Pie
                data={data.data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.fill || '#3dd598'} stroke="none" />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1b2e', border: '1px solid #3dd598', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          ) : (
            <BarChart data={data.data}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                contentStyle={{ backgroundColor: '#1a1b2e', border: '1px solid #3dd598', borderRadius: '8px', color: '#fff' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.fill || '#3dd598'} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-navy-800/50">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Bot className="text-mint-400" />
          Chat NutriLens (Ayacucho)
        </h2>
        <p className="text-sm text-gray-400">Nutrición educativa y visual.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[95%] md:max-w-[80%] rounded-2xl p-4 shadow-lg ${
                msg.role === 'user'
                  ? 'bg-mint-400 text-navy-900 rounded-br-none'
                  : 'bg-white/5 text-gray-100 rounded-bl-none border border-white/10'
              }`}
            >
              <div className="flex items-center gap-2 mb-2 opacity-70 text-xs font-bold uppercase tracking-wide border-b border-black/10 (msg.role === 'user' ? 'border-navy-900/20' : 'border-white/10') pb-2">
                {msg.role === 'user' ? (
                  <>
                    <span>Tú</span>
                    <User size={12} />
                  </>
                ) : (
                  <>
                    <Bot size={12} />
                    <span>NutriLens AI</span>
                  </>
                )}
              </div>
              
              <div className="text-sm md:text-base">
                {msg.role === 'model' ? formatText(msg.content) : msg.content}
              </div>
              
              {/* Chart Rendering */}
              {msg.type === 'chart' && msg.chartData && (
                 renderChart(msg.chartData)
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 text-gray-100 rounded-2xl rounded-bl-none p-4 flex items-center gap-3">
              <Loader2 size={18} className="animate-spin text-mint-400" />
              <span className="text-sm text-gray-300">Consultando datos nutricionales...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-navy-800/50 border-t border-white/5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ej: ¿Qué tan saludable es el Puca Picante?"
            className="flex-1 bg-navy-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mint-400 transition-colors placeholder-gray-500"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className="bg-mint-400 hover:bg-mint-500 text-navy-900 p-3 rounded-xl disabled:opacity-50 transition-colors shadow-lg shadow-mint-400/20"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;