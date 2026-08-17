import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getLeads, ApiError } from '../../services/api.js';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
    amount
  );
}

export default function LeadsTable() {
  const { token } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getLeads(token)
      .then((data) => setLeads(data.leads))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load leads.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-ink/60">Loading leads…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-ink/50">
        No leads yet. They'll show up here as soon as a homeowner completes the estimator.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line bg-canvas text-ink/60">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Phone</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Submitted</th>
            <th className="px-4 py-3 font-medium">Estimate range</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <React.Fragment key={lead._id}>
              <tr
                onClick={() => setExpandedId(expandedId === lead._id ? null : lead._id)}
                className="cursor-pointer border-b border-line last:border-0 hover:bg-canvas"
              >
                <td className="px-4 py-3 font-medium text-ink">{lead.name}</td>
                <td className="px-4 py-3 text-ink/70">{lead.phone}</td>
                <td className="px-4 py-3 text-ink/70">{lead.email}</td>
                <td className="px-4 py-3 text-ink/70">{formatDate(lead.captured_at)}</td>
                <td className="px-4 py-3 font-medium text-ink">
                  {formatCurrency(lead.estimate_low)} – {formatCurrency(lead.estimate_high)}
                </td>
              </tr>
              {expandedId === lead._id && (
                <tr className="border-b border-line bg-canvas last:border-0">
                  <td colSpan={5} className="px-4 py-3">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/40">
                      Answers (config v{lead.config_version})
                    </p>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
                      {Object.entries(lead.answers).map(([key, value]) => (
                        <div key={key} className="flex justify-between gap-2 sm:block">
                          <dt className="text-ink/50">{key}</dt>
                          <dd className="font-medium text-ink">{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
