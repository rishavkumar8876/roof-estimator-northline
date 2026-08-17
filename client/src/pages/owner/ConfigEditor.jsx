import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAdminConfig, updateAdminConfig, ApiError } from '../../services/api.js';


export default function ConfigEditor() {
  const { token } = useAuth();
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminConfig(token);
      setConfig(data.config);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load configuration.');
    } finally {
      setLoading(false);
    }
  }

  function updateQuestion(qIndex, patch) {
    setSaved(false);
    setConfig((prev) => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], ...patch };
      return { ...prev, questions };
    });
  }

  function updateOption(qIndex, oIndex, patch) {
    setSaved(false);
    setConfig((prev) => {
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[oIndex] = { ...options[oIndex], ...patch };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  }

  function updateModifier(key, value) {
    setSaved(false);
    setConfig((prev) => ({ ...prev, modifiers: { ...prev.modifiers, [key]: value } }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const data = await updateAdminConfig(token, {
        business: config.business,
        questions: config.questions,
        modifiers: config.modifiers,
      });
      setConfig(data.config);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-ink/60">Loading configuration…</p>;
  if (error && !config) return <p className="text-red-600">{error}</p>;
  if (!config) return null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4">
        <div>
          <p className="text-sm text-ink/50">Current version</p>
          <p className="font-semibold text-ink">v{config.config_version}</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm font-medium text-green-600">Saved</span>}
          {error && <span className="text-sm font-medium text-red-600">{error}</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-ink px-5 py-2.5 font-semibold text-white transition hover:bg-brick-600 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Global pricing settings</h2>
        <p className="mt-1 text-sm text-ink/60">
          These apply to every estimate, regardless of the questions below.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ModifierInput
            label="Waste factor"
            hint="e.g. 0.10 = 10%"
            value={config.modifiers.waste_factor}
            onChange={(v) => updateModifier('waste_factor', v)}
          />
          <ModifierInput
            label="Permit flat fee ($)"
            value={config.modifiers.permit_flat_fee}
            onChange={(v) => updateModifier('permit_flat_fee', v)}
          />
          <ModifierInput
            label="Estimate spread (%)"
            hint="e.g. 12 = ±12%"
            value={config.modifiers.range_spread_pct}
            onChange={(v) => updateModifier('range_spread_pct', v)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-xl text-ink">Questions</h2>
        {config.questions.map((q, qIndex) => (
          <div key={q.key} className="rounded-xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm text-ink/50">Question shown to homeowner</label>
                <input
                  value={q.label}
                  onChange={(e) => updateQuestion(qIndex, { label: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-line p-2.5 focus:outline-none focus:ring-2 focus:ring-brick-500"
                />
              </div>
              <label className="flex items-center gap-2">
                <span className="text-sm font-medium text-ink">
                  {q.active ? 'Showing to homeowners' : 'Hidden'}
                </span>
                <ToggleSwitch checked={q.active} onChange={(v) => updateQuestion(qIndex, { active: v })} />
              </label>
            </div>

            {q.type === 'number' && (
              <div className="mt-3 grid grid-cols-2 gap-3 max-w-xs">
                <ModifierInput label="Min" value={q.min} onChange={(v) => updateQuestion(qIndex, { min: v })} compact />
                <ModifierInput label="Max" value={q.max} onChange={(v) => updateQuestion(qIndex, { max: v })} compact />
              </div>
            )}

            {q.type === 'select' && (
              <div className="mt-3 flex flex-col gap-2">
                {q.options.map((opt, oIndex) => (
                  <div key={opt.value} className="flex flex-wrap items-center gap-3 rounded-lg bg-canvas p-3">
                    <span className="min-w-[140px] text-sm font-medium text-ink">{opt.label}</span>
                    {opt.rate_per_sqft !== undefined && (
                      <RateInput
                        label="$ / sq ft"
                        value={opt.rate_per_sqft}
                        onChange={(v) => updateOption(qIndex, oIndex, { rate_per_sqft: v })}
                      />
                    )}
                    {opt.multiplier !== undefined && (
                      <RateInput
                        label="Multiplier"
                        value={opt.multiplier}
                        onChange={(v) => updateOption(qIndex, oIndex, { multiplier: v })}
                      />
                    )}
                    {opt.tear_off_per_sqft !== undefined && (
                      <RateInput
                        label="Tear-off $ / sq ft"
                        value={opt.tear_off_per_sqft}
                        onChange={(v) => updateOption(qIndex, oIndex, { tear_off_per_sqft: v })}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

function ModifierInput({ label, hint, value, onChange, compact }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-ink/60">{label}</label>
      <input
        type="number"
        step="any"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className={`rounded-lg border border-line p-2.5 focus:outline-none focus:ring-2 focus:ring-brick-500 ${compact ? 'w-full' : ''}`}
      />
      {hint && <span className="text-xs text-ink/40">{hint}</span>}
    </div>
  );
}

function RateInput({ label, value, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink/70">
      {label}
      <input
        type="number"
        step="any"
        value={value ?? ''}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-24 rounded-lg border border-line p-1.5 focus:outline-none focus:ring-2 focus:ring-brick-500"
      />
    </label>
  );
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-brick-500' : 'bg-line'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  );
}
