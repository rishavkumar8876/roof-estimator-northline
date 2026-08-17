import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import ConfigEditor from './ConfigEditor.jsx';
import LeadsTable from './LeadsTable.jsx';

export default function Dashboard() {
  const [tab, setTab] = useState('leads');
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-brick-600">Owner panel</p>
            <h1 className="font-display text-xl text-ink">Northline Roofing &amp; Exteriors</h1>
          </div>
          <button onClick={logout} className="text-sm font-medium text-ink/60 hover:text-ink">
            Sign out
          </button>
        </div>
      </header>

      <nav className="mx-auto flex max-w-5xl gap-1 px-4 pt-4">
        {[
          { id: 'leads', label: 'Leads' },
          { id: 'config', label: 'Prices & questions' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id ? 'bg-white text-ink shadow-sm' : 'text-ink/50 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-2">
        {tab === 'leads' ? <LeadsTable /> : <ConfigEditor />}
      </main>
    </div>
  );
}
