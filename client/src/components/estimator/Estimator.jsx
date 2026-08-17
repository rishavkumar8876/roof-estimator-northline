import React, { useEffect, useState } from 'react';
import QuestionField from '../dynamic/QuestionField.jsx';
import ContactStep from './ContactStep.jsx';
import ResultDisplay from './ResultDisplay.jsx';
import { getPublicConfig, submitEstimate, ApiError } from '../../services/api.js';

const STEP = { LOADING: 'loading', QUESTIONS: 'questions', CONTACT: 'contact', RESULT: 'result', ERROR: 'error' };

export default function Estimator() {
  const [step, setStep] = useState(STEP.LOADING);
  const [config, setConfig] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [fieldError, setFieldError] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    setStep(STEP.LOADING);
    setLoadError(null);
    try {
      const data = await getPublicConfig();
      if (!data.questions || data.questions.length === 0) {
        setLoadError('No questions are currently configured. Please check back soon.');
        setStep(STEP.ERROR);
        return;
      }
      setConfig(data);
      setStep(STEP.QUESTIONS);
    } catch (err) {
      setLoadError(err.message);
      setStep(STEP.ERROR);
    }
  }

  function handleAnswerChange(key, value) {
    setFieldError(null);
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function goNext() {
    const question = config.questions[questionIndex];
    const value = answers[question.key];

    if (question.required && (value === undefined || value === '' || value === null)) {
      setFieldError('This field is required.');
      return;
    }
    if (question.type === 'number') {
      if (question.min != null && Number(value) < question.min) {
        setFieldError(`Must be at least ${question.min}.`);
        return;
      }
      if (question.max != null && Number(value) > question.max) {
        setFieldError(`Must be at most ${question.max}.`);
        return;
      }
    }

    setFieldError(null);
    if (questionIndex < config.questions.length - 1) {
      setQuestionIndex((i) => i + 1);
    } else {
      setStep(STEP.CONTACT);
    }
  }

  function goBack() {
    setFieldError(null);
    if (questionIndex > 0) setQuestionIndex((i) => i - 1);
  }

  async function handleContactSubmit(contact) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const data = await submitEstimate({ ...contact, answers });
      setResult(data);
      setStep(STEP.RESULT);
    } catch (err) {
      if (err instanceof ApiError && err.field) {
       
        setSubmitError(`${err.message} Please double-check your answers and try again.`);
        setStep(STEP.QUESTIONS);
        setQuestionIndex(0);
      } else {
        setSubmitError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestart() {
    setAnswers({});
    setQuestionIndex(0);
    setResult(null);
    setSubmitError(null);
    setStep(STEP.QUESTIONS);
  }

  if (step === STEP.LOADING) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-ink/60">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brick-500" />
        <p>Loading the estimator…</p>
      </div>
    );
  }

  if (step === STEP.ERROR) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-red-600">{loadError}</p>
        <button onClick={loadConfig} className="rounded-lg border border-line px-4 py-2 hover:bg-canvas">
          Try again
        </button>
      </div>
    );
  }

  if (step === STEP.RESULT && result) {
    return <ResultDisplay result={result} businessName={config?.business?.name} onRestart={handleRestart} />;
  }

  if (step === STEP.CONTACT) {
    return (
      <div className="flex flex-col gap-3">
        {submitError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{submitError}</p>
        )}
        <ContactStep onSubmit={handleContactSubmit} submitting={submitting} />
        <button
          onClick={() => setStep(STEP.QUESTIONS)}
          disabled={submitting}
          className="self-start text-sm font-medium text-ink/60 hover:text-ink"
        >
          ← Back to questions
        </button>
      </div>
    );
  }

  const question = config.questions[questionIndex];
  const progress = ((questionIndex + 1) / config.questions.length) * 100;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm text-ink/50">
          <span>
            Step {questionIndex + 1} of {config.questions.length}
          </span>
          <span>{config.business?.name}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full bg-brick-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <QuestionField
        question={question}
        value={answers[question.key]}
        onChange={handleAnswerChange}
        error={fieldError}
      />

      <div className="flex items-center justify-between">
        <button
          onClick={goBack}
          disabled={questionIndex === 0}
          className="rounded-lg px-4 py-2 font-medium text-ink/60 disabled:opacity-0 hover:bg-canvas"
        >
          ← Back
        </button>
        <button
          onClick={goNext}
          className="rounded-lg bg-ink px-6 py-2.5 font-semibold text-white transition hover:bg-brick-600"
        >
          {questionIndex < config.questions.length - 1 ? 'Next' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
