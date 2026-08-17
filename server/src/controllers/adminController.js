import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';

// GET /api/admin/leads -- protected. Most recent first.
export async function listLeads(req, res) {
  const leads = await Lead.find().sort({ captured_at: -1 }).lean();
  res.json({ leads });
}


export async function getAdminConfig(req, res) {
  const config = await Config.findOne({ is_current: true }).lean();
  if (!config) {
    return res.status(404).json({ error: 'No configuration found.' });
  }
  res.json({ config });
}


export async function updateConfig(req, res) {
  const { business, questions, modifiers } = req.body || {};

  const current = await Config.findOne({ is_current: true });
  if (!current) {
    return res.status(404).json({ error: 'No configuration found.' });
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'questions must be a non-empty array.' });
  }

  current.is_current = false;
  await current.save();

  const next = await Config.create({
    config_version: current.config_version + 1,
    business: business || current.business,
    questions,
    modifiers: modifiers || current.modifiers,
    is_current: true,
  });

  res.json({ config: next });
}
