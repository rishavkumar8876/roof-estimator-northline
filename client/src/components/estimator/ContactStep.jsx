import React, { useState } from 'react';

export default function ContactStep({ onSubmit, submitting }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.phone.trim()) next.phone = 'Please enter a phone number.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (validate()) onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-2xl text-ink">Almost there</h2>
        <p className="mt-1 text-ink/60">
          Where should we send your estimate? Northline will follow up directly.
        </p>
      </div>

      {[
        { key: 'name', label: 'Full name', type: 'text' },
        { key: 'phone', label: 'Phone number', type: 'tel' },
        { key: 'email', label: 'Email address', type: 'email' },
      ].map((field) => (
        <div key={field.key} className="flex flex-col gap-2">
          <label htmlFor={field.key} className="font-medium text-ink">
            {field.label}
          </label>
          <input
            id={field.key}
            type={field.type}
            value={form[field.key]}
            onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
            className={`w-full rounded-lg border p-3 text-lg focus:outline-none focus:ring-2 focus:ring-brick-500 ${
              errors[field.key] ? 'border-red-400 bg-red-50' : 'border-line bg-white'
            }`}
          />
          {errors[field.key] && <p className="text-sm text-red-600">{errors[field.key]}</p>}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-lg bg-ink px-6 py-3 font-semibold text-white transition hover:bg-brick-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Calculating your estimate…' : 'Get my estimate'}
      </button>
    </form>
  );
}
