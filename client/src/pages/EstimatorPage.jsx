import React from 'react';
import Estimator from '../components/estimator/Estimator.jsx';

export default function EstimatorPage() {
  return (
    <div className="min-h-screen bg-canvas px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-lg">
        <header className="mb-8 text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-brick-600">
            Northline Roofing &amp; Exteriors
          </p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
            Get your roof estimate in under a minute
          </h1>
          <p className="mt-2 text-ink/60">
            Answer a few quick questions about your roof — no call required.
          </p>
        </header>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <Estimator />
        </div>

        <footer className="mt-6 text-center text-sm text-ink/40">
          <a href="/admin/login" className="hover:text-ink/60">
            Owner login
          </a>
        </footer>
      </div>
    </div>
  );
}
