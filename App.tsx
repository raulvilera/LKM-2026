
import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProfessorView from './components/ProfessorView';
import { Incident, View, User } from './types';

const STORAGE_KEY = 'lydia_kitz_incidents_2026_v2';

const App: React.FC = () => {
  const [view, setView] = useState<View>('login');
  const [user, setUser] = useState<User | null>(null);
  
  // Carregamento inicial síncrono para evitar atrasos na renderização
  const [incidents, setIncidents] = useState<Incident[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Falha ao ler dados locais:", e);
      return [];
    }
  });

  // Salva automaticamente no localStorage sempre que houver mudança
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  }, [incidents]);

  const handleLogin = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setView('login');
  };

  // Função única e robusta para salvar um ou múltiplos registros
  const handleSaveIncident = (newIncident: Incident | Incident[]) => {
    const itemsToAdd = Array.isArray(newIncident) ? newIncident : [newIncident];
    // Adiciona os novos itens no topo do array para aparecerem primeiro no histórico
    setIncidents(prev => [...itemsToAdd, ...prev]);
  };

  if (view === 'login') {
    return <Login onLogin={handleLogin} />;
  }

  // Direcionamento para a View do Professor
  if (user?.role === 'professor') {
    return (
      <ProfessorView 
        user={user}
        incidents={incidents}
        onSave={handleSaveIncident}
        onLogout={handleLogout}
      />
    );
  }

  // Direcionamento para a View da Gestão
  return (
    <Dashboard 
      user={user!}
      incidents={incidents} 
      onSave={handleSaveIncident as any}
      onLogout={handleLogout}
    />
  );
};

export default App;
