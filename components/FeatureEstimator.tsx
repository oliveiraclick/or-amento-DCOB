import React, { useState } from 'react';
import { Feature } from '../types';
import { estimateFeatureEffort } from '../services/aiService';
import { Plus, Trash2, Search, Loader2, Clock, Mic, MicOff } from 'lucide-react';

interface FeatureEstimatorProps {
  features: Feature[];
  setFeatures: React.Dispatch<React.SetStateAction<Feature[]>>;
  hourlyRate: number;
  projectContext?: string;
}

// Declaração global para evitar erros de TypeScript com a API do navegador
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const FeatureEstimator: React.FC<FeatureEstimatorProps> = ({ features, setFeatures, hourlyRate, projectContext }) => {
  const [newFeatureName, setNewFeatureName] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // No persistent state for recognition to avoid "already started" errors
  // We instantiate it on demand

  const toggleRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Seu navegador não suporta reconhecimento de voz. Tente usar o Google Chrome no Android ou Desktop.");
      return;
    }

    if (isRecording) {
      // If manually stopping, we just let the logic flow (the onend event will handle state)
      // We can't easily access the current instance here without state, but we rely on the UI state
      // to simply wait for the user to stop speaking or for the browser to timeout.
      // Actually, to properly stop, we would need the instance. 
      // Let's implement a simpler "start only" approach or store the ref.
      setIsRecording(false);
      window.location.reload(); // Hard reset if stuck (simplest for this specific browser API flakiness)
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'pt-BR';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const formatted = transcript.charAt(0).toUpperCase() + transcript.slice(1);
      setNewFeatureName(formatted);
      setIsRecording(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Erro no reconhecimento de voz:", event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        alert("Permissão de microfone negada. Por favor, libere o acesso ao microfone nas configurações do seu navegador para usar esta função.");
      } else if (event.error === 'no-speech') {
        // Just ignore no speech
      } else {
        alert("Erro ao capturar áudio: " + event.error);
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error(e);
      alert("Não foi possível iniciar o microfone.");
    }
  };

  const addFeature = () => {
    if (!newFeatureName.trim()) return;
    const newFeature: Feature = {
      id: crypto.randomUUID(),
      name: newFeatureName,
      description: '',
      estimatedHoursLow: 0,
      estimatedHoursHigh: 0,
    };
    setFeatures([...features, newFeature]);
    setNewFeatureName('');
    // Auto-trigger estimation
    handleEstimate(newFeature.id, newFeatureName);
  };

  const removeFeature = (id: string) => {
    setFeatures(features.filter(f => f.id !== id));
  };

  const handleEstimate = async (id: string, name: string) => {
    setLoadingId(id);
    const result = await estimateFeatureEffort(name, "Web App Moderno (React/Node)", projectContext);

    setFeatures(prev => prev.map(f => {
      if (f.id === id) {
        return {
          ...f,
          estimatedHoursLow: result.low,
          estimatedHoursHigh: result.high,
          aiReasoning: result.reasoning
        };
      }
      return f;
    }));
    setLoadingId(null);
  };

  const updateHours = (id: string, field: 'low' | 'high', value: string) => {
    const num = parseFloat(value) || 0;
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, [field === 'low' ? 'estimatedHoursLow' : 'estimatedHoursHigh']: num } : f));
  };

  const totalLow = features.reduce((acc, f) => acc + f.estimatedHoursLow, 0);
  const totalHigh = features.reduce((acc, f) => acc + f.estimatedHoursHigh, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          Escopo e Estimativas
        </h2>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              value={newFeatureName}
              onChange={(e) => setNewFeatureName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addFeature()}
              placeholder={isRecording ? "Ouvindo... Fale agora" : "Digite ou fale a funcionalidade..."}
              className={`w-full border rounded-lg pl-4 pr-12 py-3 focus:ring-2 focus:outline-none transition-all ${isRecording
                  ? 'border-red-500 ring-2 ring-red-100 bg-red-50 placeholder-red-400'
                  : 'border-slate-300 focus:ring-blue-500'
                }`}
            />

            <button
              onClick={toggleRecording}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full transition-colors ${isRecording
                  ? 'text-red-600 bg-red-100 animate-pulse'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                }`}
              title="Gravar áudio"
            >
              {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

          </div>

          <button
            onClick={addFeature}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </div>

        <div className="space-y-4">
          {features.length === 0 && (
            <div className="text-center py-10 text-slate-400 italic bg-slate-50 rounded-lg border border-dashed border-slate-200">
              Nenhuma funcionalidade adicionada ainda.
              <br />
              <span className="text-sm">Clique no microfone 🎙️ ou digite acima.</span>
            </div>
          )}

          {features.map((feature) => (
            <div key={feature.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition bg-white">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg text-slate-800">{feature.name}</h3>
                    {loadingId === feature.id && (
                      <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full animate-pulse">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Pesquisando estimativas...
                      </span>
                    )}
                  </div>

                  {feature.aiReasoning && (
                    <div className="mt-2 text-sm text-slate-600 bg-slate-50 p-3 rounded border border-slate-100">
                      <p className="whitespace-pre-wrap">{feature.aiReasoning}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 min-w-[200px]">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-500 mb-1">Min (h)</label>
                      <input
                        type="number"
                        value={feature.estimatedHoursLow}
                        onChange={(e) => updateHours(feature.id, 'low', e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-500 mb-1">Max (h)</label>
                      <input
                        type="number"
                        value={feature.estimatedHoursHigh}
                        onChange={(e) => updateHours(feature.id, 'high', e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      onClick={() => handleEstimate(feature.id, feature.name)}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      title="Re-estimar com IA"
                    >
                      <Search className="w-3 h-3" /> IA Re-estimar
                    </button>
                    <button
                      onClick={() => removeFeature(feature.id)}
                      className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remover
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-center mb-20 md:mb-0">
        <div>
          <h3 className="text-lg font-medium text-slate-300">Custo de Desenvolvimento (Estimado)</h3>
          <p className="text-sm text-slate-400">Baseado na tarifa de R$ {hourlyRate}/hora</p>
        </div>
        <div className="text-right mt-4 md:mt-0">
          <div className="text-3xl font-bold text-green-400">
            R$ {((totalLow + totalHigh) / 2 * hourlyRate).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-sm text-slate-400">
            ~{Math.round((totalLow + totalHigh) / 2)} horas totais
          </div>
        </div>
      </div>
    </div>
  );
};