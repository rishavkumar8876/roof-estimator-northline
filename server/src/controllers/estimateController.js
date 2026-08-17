import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { validateAnswers, calculateEstimate, EstimateValidationError } from '../services/calculator.js';


export async function createEstimate(req, res) {
  const { name, phone, email, answers } = req.body || {};

  if (!name || !phone || !email) {
    return res.status(400).json({ error: 'Name, phone, and email are all required.' });
  }
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Answers payload is missing.' });
  }

  const config = await Config.findOne({ is_current: true }).lean();
  if (!config) {
    return res.status(503).json({ error: 'Estimator is not configured yet. Please try again shortly.' });
  }

  try {
    validateAnswers(config, answers);
  } catch (err) {
    if (err instanceof EstimateValidationError) {
      return res.status(400).json({ error: err.message, field: err.field });
    }
    throw err;
  }

  const { estimate_low, estimate_high } = calculateEstimate(config, answers);

  const lead = await Lead.create({
    name,
    phone,
    email,
    answers,
    config_version: config.config_version,
    estimate_low,
    estimate_high,
  });

  res.status(201).json({
    lead_id: lead._id,
    currency: config.business?.currency || 'USD',
    estimate_low,
    estimate_high,
  });
}
