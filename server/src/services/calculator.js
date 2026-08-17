// Server-side pricing engine. This is the one place the actual money math
// happens -- the frontend only ever sees the final { estimate_low, estimate_high }.
//
// Formula (see DECISIONS.md for the plain-language version):
//   Base Material Cost = A x R_m x (1 + W)
//   Tear-Off Cost       = A x R_t
//   Adjusted Subtotal   = (Base Material Cost + Tear-Off Cost) x M_p x M_s
//   E_mid               = Adjusted Subtotal + F_p
//   E_low               = E_mid x (1 - S)
//   E_high              = E_mid x (1 + S)

function findQuestion(questions, key) {
  return questions.find((q) => q.key === key) || null;
}

function findOption(question, value) {
  if (!question || !question.options) return null;
  return question.options.find((opt) => opt.value === String(value)) || null;
}

export class EstimateValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'EstimateValidationError';
    this.field = field;
  }
}

// Validates raw answers against the ACTIVE questions in the given config.
// Throws EstimateValidationError with a human-readable message on failure.
export function validateAnswers(config, answers) {
  const activeQuestions = config.questions.filter((q) => q.active);

  for (const q of activeQuestions) {
    const raw = answers ? answers[q.key] : undefined;

    if (q.required && (raw === undefined || raw === null || raw === '')) {
      throw new EstimateValidationError(`"${q.label}" is required.`, q.key);
    }
    if (raw === undefined || raw === null || raw === '') continue;

    if (q.type === 'number') {
      const num = Number(raw);
      if (Number.isNaN(num)) {
        throw new EstimateValidationError(`"${q.label}" must be a number.`, q.key);
      }
      if (typeof q.min === 'number' && num < q.min) {
        throw new EstimateValidationError(`"${q.label}" must be at least ${q.min}.`, q.key);
      }
      if (typeof q.max === 'number' && num > q.max) {
        throw new EstimateValidationError(`"${q.label}" must be at most ${q.max}.`, q.key);
      }
    }

    if (q.type === 'select') {
      const opt = findOption(q, raw);
      if (!opt) {
        throw new EstimateValidationError(`"${raw}" is not a valid option for "${q.label}".`, q.key);
      }
    }
  }

  return true;
}

// Computes { estimate_low, estimate_high } from a config document and a
// validated answers object. Assumes validateAnswers() has already run.
export function calculateEstimate(config, answers) {
  const { questions, modifiers } = config;

  const roofArea = Number(answers.roof_area || 0);

  const materialOpt = findOption(findQuestion(questions, 'material'), answers.material);
  const pitchOpt = findOption(findQuestion(questions, 'pitch'), answers.pitch);
  const layersOpt = findOption(findQuestion(questions, 'layers'), answers.layers);
  const storiesOpt = findOption(findQuestion(questions, 'stories'), answers.stories);

  // Numeric coercion guards against legacy seed data storing multipliers as
  // strings (e.g. "1.12") -- see DECISIONS.md, "seed data oddities".
  const ratePerSqft = Number(materialOpt?.rate_per_sqft ?? 0);
  const pitchMult = Number(pitchOpt?.multiplier ?? 1.0);
  const tearOffPerSqft = Number(layersOpt?.tear_off_per_sqft ?? 0);
  const storiesMult = Number(storiesOpt?.multiplier ?? 1.0);

  const wasteFactor = Number(modifiers?.waste_factor ?? 0.1);
  const permitFee = Number(modifiers?.permit_flat_fee ?? 350);
  // range_spread_pct is stored as a whole number (12 = 12%), convert to a fraction.
  const spreadPct = Number(modifiers?.range_spread_pct ?? 12) / 100;

  const baseMaterialCost = roofArea * ratePerSqft * (1 + wasteFactor);
  const tearOffCost = roofArea * tearOffPerSqft;
  const adjustedSubtotal = (baseMaterialCost + tearOffCost) * pitchMult * storiesMult;
  const midPointEstimate = adjustedSubtotal + permitFee;

  const estimateLow = Math.round(midPointEstimate * (1 - spreadPct));
  const estimateHigh = Math.round(midPointEstimate * (1 + spreadPct));

  return { estimate_low: estimateLow, estimate_high: estimateHigh };
}
