import { useState } from 'react';
import { UserRoleProvider, useUserRole } from './contexts/UserRoleContext';
import BuilderPage from './pages/BuilderPage';
import FillerPage from './pages/FillerPage';
import './App.css';

function AppContent() {
  const { role, toggleRole } = useUserRole();
  const [currentView, setCurrentView] = useState<'builder' | 'filler'>('builder');

  return (
    <div style={{ height: '100vh', background: '#f3f4f6' }}>
      {/* Header */}
      <header style={{ 
        background: '#fff', 
        borderBottom: '1px solid #e5e7eb', 
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
            Email Template Builder
          </h1>
          <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '14px' }}>
            Sistema de criação e preenchimento de templates de e-mail
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* User Role Display */}
          <div style={{ 
            padding: '8px 16px', 
            background: role === 'internal' ? '#dbeafe' : '#f3f4f6',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            color: role === 'internal' ? '#1e40af' : '#6b7280'
          }}>
            Usuário: {role === 'internal' ? 'Interno (Builder)' : 'Final (Filler)'}
          </div>
          
          {/* Role Toggle */}
          <button
            onClick={toggleRole}
            style={{
              padding: '8px 16px',
              background: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Trocar Perfil
          </button>
          
          {/* Navigation */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setCurrentView('builder')}
              disabled={role !== 'internal'}
              style={{
                padding: '8px 16px',
                background: currentView === 'builder' && role === 'internal' ? '#2563eb' : '#e5e7eb',
                color: currentView === 'builder' && role === 'internal' ? 'white' : '#6b7280',
                border: 'none',
                borderRadius: '6px',
                cursor: role === 'internal' ? 'pointer' : 'not-allowed',
                fontSize: '14px'
              }}
            >
              Template Builder
            </button>
            
            <button
              onClick={() => setCurrentView('filler')}
              disabled={role !== 'final'}
              style={{
                padding: '8px 16px',
                background: currentView === 'filler' && role === 'final' ? '#2563eb' : '#e5e7eb',
                color: currentView === 'filler' && role === 'final' ? 'white' : '#6b7280',
                border: 'none',
                borderRadius: '6px',
                cursor: role === 'final' ? 'pointer' : 'not-allowed',
                fontSize: '14px'
              }}
            >
              Template Filler
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ height: 'calc(100vh - 73px)' }}>
        {currentView === 'builder' && role === 'internal' && <BuilderPage />}
        {currentView === 'filler' && role === 'final' && <FillerPage />}
        
        {/* Access Denied Messages */}
        {currentView === 'builder' && role !== 'internal' && (
          <div style={{ 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: '#fff'
          }}>
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <h2 style={{ color: '#dc2626', marginBottom: '16px' }}>Acesso Negado</h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Você precisa estar no perfil "Interno" para acessar o Template Builder.
              </p>
              <button
                onClick={toggleRole}
                style={{
                  padding: '12px 24px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                Trocar para Perfil Interno
              </button>
            </div>
          </div>
        )}
        
        {currentView === 'filler' && role !== 'final' && (
          <div style={{ 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: '#fff'
          }}>
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <h2 style={{ color: '#dc2626', marginBottom: '16px' }}>Acesso Negado</h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Você precisa estar no perfil "Final" para acessar o Template Filler.
              </p>
              <button
                onClick={toggleRole}
                style={{
                  padding: '12px 24px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                Trocar para Perfil Final
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <UserRoleProvider>
      <AppContent />
    </UserRoleProvider>
  );
}

export default App;
