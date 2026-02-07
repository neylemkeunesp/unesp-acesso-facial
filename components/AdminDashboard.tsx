
import React, { useState, useEffect } from 'react';
import { UserRegistration } from '../types';
import { getAllRegistrations, clearAllData, deleteRegistration } from '../db';
import { testSyncConnection } from '../services/syncService';
import { CONFIG } from '../config';

interface AdminDashboardProps {
  onBack: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack }) => {
  const [registrations, setRegistrations] = useState<UserRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [scriptUrl, setScriptUrl] = useState(localStorage.getItem('unesp_sheets_url') || CONFIG.GOOGLE_SCRIPT_URL);
  const [urlError, setUrlError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAllRegistrations();
      setRegistrations(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    validateUrl(scriptUrl);
  }, []);

  const validateUrl = (url: string) => {
    if (!url) {
      setUrlError(null);
      return;
    }
    const clean = url.trim();
    if (clean.includes('/dev')) {
      setUrlError("Atenção: URL termina em '/dev'. Use a URL da Implantação Executável (/exec).");
    } else if (!clean.includes('/exec')) {
      setUrlError("Aviso: A URL parece incorreta. Ela deve terminar geralmente em '/exec'.");
    } else {
      setUrlError(null);
    }
  };

  const saveUrl = (url: string) => {
    const clean = url.trim(); // Força limpeza ao salvar
    setScriptUrl(clean);
    validateUrl(clean);
    localStorage.setItem('unesp_sheets_url', clean);
  };

  const handleTestConnection = async () => {
    if (!scriptUrl) return alert("Insira uma URL primeiro!");
    setTesting(true);
    await new Promise(r => setTimeout(r, 500));
    const success = await testSyncConnection(scriptUrl);
    setTesting(false);
    if (success) {
      alert("Comando enviado! Verifique sua planilha.");
    } else {
      alert("Erro 401 ou Malformed: O servidor recusou. Verifique se a URL está correta e se a permissão é 'Anyone'.");
    }
  };

  const downloadBackup = () => {
    const dataStr = JSON.stringify(registrations, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_biometria_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 max-h-[85vh] overflow-y-auto pr-2 custom-scrollbar">
      <div className="mb-6 p-6 bg-red-50 rounded-3xl border border-red-200 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-sm font-black text-red-700 uppercase tracking-widest flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Diagnóstico de Erro
            </h3>
            <p className="text-[10px] text-red-600 font-bold mt-1">Siga rigorosamente os passos abaixo.</p>
          </div>
          <button onClick={() => setShowHelp(!showHelp)} className="text-[10px] font-bold text-red-600 underline whitespace-nowrap">
            {showHelp ? 'Recolher' : 'Ler Solução'}
          </button>
        </div>

        {showHelp && (
          <div className="mb-4 text-[11px] text-red-900 bg-white/80 p-4 rounded-xl border border-red-100">
            <p className="font-bold mb-2">Para resolver "Malformed Request" ou "401":</p>
            <ol className="list-decimal ml-4 space-y-2">
              <li>Use uma conta <b>Gmail Pessoal</b> (não Unesp).</li>
              <li>Publique como "App da Web" -&gt; Acesso: <b>Qualquer pessoa (Anyone)</b>.</li>
              <li><b>IMPORTANTE:</b> Copie a URL gerada e certifique-se de que não há espaços vazios no final.</li>
            </ol>
          </div>
        )}

        <div className="mt-2 space-y-3">
          <div>
            <input
              type="text"
              value={scriptUrl}
              onChange={(e) => saveUrl(e.target.value)}
              placeholder="https://script.google.com/.../exec"
              className={`w-full text-xs p-4 rounded-2xl border focus:outline-none focus:ring-2 bg-white shadow-inner ${urlError ? 'border-red-300 focus:ring-red-500 text-red-700' : 'border-red-200 focus:ring-red-500'
                }`}
            />
            {urlError && <p className="text-[10px] text-red-600 font-bold mt-1 ml-2">{urlError}</p>}
          </div>

          <button
            onClick={handleTestConnection}
            disabled={testing}
            className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md ${testing ? 'bg-slate-200 text-slate-400' : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
              }`}
          >
            {testing ? 'Verificando...' : 'Testar Conexão Novamente'}
          </button>
        </div>
      </div>

      <div className="flex justify-between items-end mb-6 px-1">
        <div>
          <h2 className="text-xl font-black text-slate-900">Histórico</h2>
          <p className="text-slate-500 text-[10px] uppercase font-bold tracking-tighter">Dados locais</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadBackup}
            className="text-blue-600 text-[10px] font-bold uppercase hover:underline"
          >
            Baixar Backup JSON
          </button>
          <span className="text-slate-300">|</span>
          <button
            onClick={async () => { if (confirm("Isso apagará todos os dados do dispositivo. Continuar?")) { await clearAllData(); loadData(); } }}
            className="text-red-400 text-[10px] font-bold uppercase hover:text-red-600 hover:underline"
          >
            Limpar Tudo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>
      ) : registrations.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
          <p className="text-slate-400 text-xs font-medium">Nenhum cadastro realizado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {registrations.map((reg) => (
            <div key={reg.id} className="bg-white border border-slate-100 p-4 rounded-3xl flex items-center gap-4 group hover:shadow-xl transition-all">
              <div className="flex -space-x-4 shrink-0">
                <div className="w-12 h-14 rounded-2xl bg-slate-100 border-2 border-white overflow-hidden shadow-sm">
                  {reg.photoFront1 && <img src={reg.photoFront1} className="w-full h-full object-cover" />}
                </div>
                <div className="w-12 h-14 rounded-2xl bg-slate-100 border-2 border-white overflow-hidden shadow-sm">
                  {reg.photoFront2 && <img src={reg.photoFront2} className="w-full h-full object-cover" />}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{reg.email}</p>
                <p className="text-[10px] text-slate-400 font-bold">{new Date(reg.timestamp).toLocaleString('pt-BR')}</p>
              </div>
              <div className="flex items-center gap-3">
                {reg.synced ? (
                  <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                ) : (
                  <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
                )}
                <button
                  onClick={() => reg.id && confirm("Excluir este registro?") && deleteRegistration(reg.id).then(loadData)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-500 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button onClick={onBack} className="mt-8 w-full py-4 text-[10px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-[0.3em] border-t border-slate-100">
        Fechar Painel
      </button>
    </div>
  );
};

export default AdminDashboard;
