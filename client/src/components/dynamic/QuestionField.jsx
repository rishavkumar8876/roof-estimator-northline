import React from 'react';


export default function QuestionField({ question, value, onChange, error }) {
  if (question.type === 'number') {
    return (
      <div className="flex flex-col gap-2">
        <label className="font-medium text-ink" htmlFor={question.key}>
          {question.label}
          {question.unit ? <span className="text-ink/50 font-normal"> ({question.unit})</span> : null}
        </label>
        <input
          id={question.key}
          type="number"
          inputMode="numeric"
          min={question.min}
          max={question.max}
          value={value ?? ''}
          onChange={(e) => onChange(question.key, e.target.value === '' ? '' : Number(e.target.value))}
          className={`w-full rounded-lg border p-3 text-lg focus:outline-none focus:ring-2 focus:ring-brick-500 ${
            error ? 'border-red-400 bg-red-50' : 'border-line bg-white'
          }`}
          placeholder={
            question.min != null && question.max != null
              ? `Between ${question.min} and ${question.max}`
              : ''
          }
          required={question.required}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  if (question.type === 'select') {
    return (
      <div className="flex flex-col gap-2">
        <span className="font-medium text-ink">{question.label}</span>
        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition ${
                value === opt.value
                  ? 'border-brick-500 bg-brick-50 ring-1 ring-brick-500'
                  : 'border-line bg-white hover:bg-canvas'
              }`}
            >
              <span className="font-medium">{opt.label}</span>
              <input
                type="radio"
                name={question.key}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(question.key, opt.value)}
                className="h-4 w-4 accent-brick-500"
              />
            </label>
          ))}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  
  return (
    <p className="text-sm text-red-600">
      Unsupported question type "{question.type}" for "{question.label}".
    </p>
  );
}
