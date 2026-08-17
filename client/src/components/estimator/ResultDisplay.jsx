import React from 'react';

function formatCurrency(amount, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ResultDisplay({ result, businessName, onRestart }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="rounded-full bg-brick-50 px-3 py-1 text-sm font-medium text-brick-600">
        Your estimate is ready
      </span>
      <h2 className="font-display text-3xl text-ink">
        {formatCurrency(result.estimate_low, result.currency)} – {formatCurrency(result.estimate_high, result.currency)}
      </h2>
      <p className="max-w-sm text-ink/60">
        This range reflects typical material, labor, and permit costs for the details you provided.
        A member of the {businessName || 'Northline'} team will reach out to confirm the final number.
      </p>
      <button
        onClick={onRestart}
        className="mt-2 rounded-lg border border-line px-5 py-2.5 font-medium text-ink transition hover:bg-canvas"
      >
        Start a new estimate
      </button>
    </div>
  );
}
