import { Config } from '../models/Config.js';


export async function getPublicConfig(req, res) {
  const config = await Config.findOne({ is_current: true }).lean();
  if (!config) {
    return res.status(503).json({ error: 'Estimator is not configured yet. Please try again shortly.' });
  }

  const activeQuestions = config.questions
    .filter((q) => q.active)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((q) => ({
      key: q.key,
      label: q.label,
      type: q.type,
      unit: q.unit,
      required: q.required,
      min: q.min,
      max: q.max,
      options: (q.options || []).map((opt) => ({ value: opt.value, label: opt.label })),
    }));

  res.json({
    config_version: config.config_version,
    business: config.business,
    questions: activeQuestions,
  });
}
