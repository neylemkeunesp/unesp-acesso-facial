
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0057b7] rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm">
            U
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none">Unesp</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Acesso Biométrico</p>
          </div>
        </div>
        <div className="text-xs text-slate-400 hidden sm:block">
          SGI - Sistema de Gestão de Identidade
        </div>
      </header>

      <main className="flex-1 container mx-auto max-w-2xl px-4 py-8">
        {title && <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">{title}</h2>}
        {children}
      </main>

      <footer className="py-6 px-4 text-center border-t border-slate-200 bg-white">
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} Universidade Estadual Paulista "Júlio de Mesquita Filho"
        </p>
      </footer>
    </div>
  );
};

export default Layout;
