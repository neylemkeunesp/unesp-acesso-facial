
import React, { useState, useCallback } from 'react';
import { Step, UserData } from './types';
import Layout from './components/Layout';
import CameraView from './components/CameraView';
import AdminDashboard from './components/AdminDashboard';
import { analyzePhotoQuality } from './services/geminiService';
import { saveRegistration } from './db';
import { syncToGoogleSheets } from './services/syncService';
import { CONFIG } from './config';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.EMAIL);
  const [userData, setUserData] = useState<UserData>({
    email: '',
    photoFront1: null,
    photoFront2: null,
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleEmailSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    if (email.endsWith('@unesp.br')) {
      setUserData(prev => ({ ...prev, email }));
      setCurrentStep(Step.PHOTO_FRONT_1);
    } else {
      alert("Por favor, use um e-mail institucional @unesp.br");
    }
  };

  const processPhoto = async (photo: string, step: 'front1' | 'front2') => {
    setIsAnalyzing(true);
    setFeedback(null);

    // Ambas são fotos frontais para a IA
    const result = await analyzePhotoQuality(photo, 'front');

    if (result.isValid) {
      if (step === 'front1') {
        setUserData(prev => ({ ...prev, photoFront1: photo }));
        setCurrentStep(Step.PHOTO_FRONT_2);
      } else {
        setUserData(prev => ({ ...prev, photoFront2: photo }));
        setCurrentStep(Step.REVIEW);
      }
    } else {
      setFeedback(result.feedback);
    }

    setIsAnalyzing(false);
  };

  const handleFinalSubmit = async () => {
    setIsSaving(true);
    try {
      const timestamp = new Date().toISOString();
      const scriptUrl = localStorage.getItem('unesp_sheets_url') || CONFIG.GOOGLE_SCRIPT_URL;

      let synced = false;
      if (scriptUrl) {
        synced = await syncToGoogleSheets({ ...userData, timestamp }, scriptUrl);
      }

      await saveRegistration({
        ...userData,
        timestamp,
        synced
      });

      setCurrentStep(Step.SUCCESS);
    } catch (err) {
      console.error(err);
      alert("Erro ao gravar dados.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout>
      <div className="absolute top-4 right-4 z-[100]">
        <button
          onClick={() => setCurrentStep(currentStep === Step.ADMIN ? Step.EMAIL : Step.ADMIN)}
          className="bg-white/90 backdrop-blur shadow-sm border border-slate-200 px-3 py-1.5 rounded-full text-[10px] font-bold text-slate-500 hover:text-blue-600 uppercase tracking-widest transition-all"
        >
          {currentStep === Step.ADMIN ? 'Fechar Admin' : 'Painel Admin'}
        </button>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-100 relative overflow-hidden">

        {currentStep !== Step.ADMIN && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 to-blue-600"></div>
        )}

        {currentStep !== Step.ADMIN && currentStep !== Step.SUCCESS && (
          <div className="flex justify-center mb-8 gap-2">
            {[Step.EMAIL, Step.PHOTO_FRONT_1, Step.PHOTO_FRONT_2, Step.REVIEW].map((s, idx) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${currentStep === s ? 'w-8 bg-blue-600' :
                  (Object.values(Step).indexOf(currentStep) > idx ? 'w-2 bg-blue-200' : 'w-2 bg-slate-100')
                  }`}
              />
            ))}
          </div>
        )}

        {feedback && (
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-400 p-4 text-amber-800 text-sm rounded-r-lg">
            <p className="font-bold">Dica da IA:</p>
            <p>{feedback}</p>
          </div>
        )}

        {(isAnalyzing || isSaving) && (
          <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-xs text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="font-bold text-slate-800 text-lg">{isSaving ? 'Sincronizando...' : 'Processando...'}</p>
              <p className="text-sm text-slate-500 mt-2">
                {isSaving ? 'Enviando dados para o banco de dados.' : 'Verificando qualidade da foto frontal.'}
              </p>
            </div>
          </div>
        )}

        {currentStep === Step.ADMIN && (
          <AdminDashboard onBack={() => setCurrentStep(Step.EMAIL)} />
        )}

        {currentStep === Step.EMAIL && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2 leading-tight">Cadastro Biométrico Unesp</h2>
              <p className="text-slate-500">Inicie seu cadastro capturando duas fotos frontais.</p>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail Institucional</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="nome@unesp.br"
                  className="w-full px-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2"
              >
                Prosseguir para Fotos
              </button>
            </form>
          </div>
        )}

        {currentStep === Step.PHOTO_FRONT_1 && (
          <div className="animate-in fade-in duration-300">
            <CameraView
              label="Foto Frontal 1"
              description="Olhe diretamente para a lente com expressão neutra."
              onCapture={(img) => processPhoto(img, 'front1')}
            />
          </div>
        )}

        {currentStep === Step.PHOTO_FRONT_2 && (
          <div className="animate-in fade-in duration-300">
            <CameraView
              label="Foto Frontal 2"
              description="Mantenha-se de frente (pode sorrir ou girar levemente a cabeça)."
              onCapture={(img) => processPhoto(img, 'front2')}
            />
            <button
              onClick={() => setCurrentStep(Step.PHOTO_FRONT_1)}
              className="mt-4 text-slate-400 text-xs font-bold uppercase tracking-widest w-full text-center"
            >
              Refazer primeira foto
            </button>
          </div>
        )}

        {currentStep === Step.REVIEW && (
          <div className="animate-in zoom-in-95 duration-500">
            <h2 className="text-xl font-bold text-slate-900 mb-6 text-center">Revisão do Cadastro</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2 text-center">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border-2 border-slate-100">
                  <img src={userData.photoFront1!} className="w-full h-full object-cover" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Foto 1</span>
              </div>
              <div className="space-y-2 text-center">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border-2 border-slate-100">
                  <img src={userData.photoFront2!} className="w-full h-full object-cover" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Foto 2</span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl mb-8">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">E-mail Confirmado</p>
              <p className="text-slate-800 font-bold">{userData.email}</p>
            </div>

            <button
              onClick={handleFinalSubmit}
              disabled={isSaving}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 transition-all"
            >
              Confirmar e Salvar Cadastro
            </button>
          </div>
        )}

        {currentStep === Step.SUCCESS && (
          <div className="text-center animate-in zoom-in-95 duration-700 py-10">
            <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-100">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Concluído!</h2>
            <p className="text-slate-500 mb-8 px-4">
              As duas fotos frontais foram registradas com sucesso.
            </p>
            <button
              onClick={() => { setUserData({ email: '', photoFront1: null, photoFront2: null }); setCurrentStep(Step.EMAIL); }}
              className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl"
            >
              Novo Cadastro
            </button>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default App;
