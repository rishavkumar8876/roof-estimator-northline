import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';

// Config v3, exactly as supplied in the client brief, with `order` added
// (the brief doesn't specify display order, so questions are kept in the
// order they were given -- see DECISIONS.md).
const seedConfig = {
  config_version: 3,
  business: { name: 'Northline Roofing & Exteriors', region: 'Columbus, OH', currency: 'USD' },
  is_current: true,
  questions: [
    {
      key: 'roof_area', label: 'Roughly how big is your roof?', type: 'number',
      unit: 'sq ft', required: true, min: 300, max: 12000, active: true, order: 1,
    },
    {
      key: 'material', label: 'What material do you want?', type: 'select',
      required: true, active: true, order: 2,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 },
      ],
    },
    {
      key: 'pitch', label: 'How steep is the roof?', type: 'select',
      required: true, active: true, order: 3,
      options: [
        { value: 'low', label: 'Low - you could walk on it', multiplier: 1.0 },
        // Source data has this as a STRING ("1.12") -- normalized to a Number here.
        { value: 'medium', label: 'Medium', multiplier: Number('1.12') },
        { value: 'steep', label: 'Steep - not walkable', multiplier: 1.30 },
      ],
    },
    {
      key: 'layers', label: 'How many layers of old roofing are on there now?', type: 'select',
      required: true, active: true, order: 4,
      options: [
        { value: '0', label: 'None - new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 },
      ],
    },
    {
      key: 'stories', label: 'How many stories is the house?', type: 'select',
      required: true, active: true, order: 5,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 },
      ],
    },
  ],
  modifiers: { waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 },
};

// Historical leads exactly as supplied. ld_0917 predates config_version 3 and
// references a material ("slate_natural") and keys (chimney_count,
// gutter_replace) that don't exist in v3 -- kept as-is on purpose, since
// `answers` is stored as free-form JSON precisely to survive config drift.
const seedLeads = [
  {
    name: 'Ana Ruiz', phone: '+1-614-555-0148', email: 'aruiz@example.com',
    captured_at: new Date('2026-06-02T14:20:11Z'), config_version: 3,
    answers: { roof_area: 2100, material: 'asphalt_arch', pitch: 'medium', layers: '1', stories: '2' },
    estimate_low: 21480, estimate_high: 27260,
  },
  {
    name: 'Bill Tanner', phone: '+1-614-555-0192', email: 'btanner@example.com',
    captured_at: new Date('2026-03-18T09:02:44Z'), config_version: 1,
    answers: { roof_area: 1450, material: 'slate_natural', pitch: 'steep', chimney_count: 2, gutter_replace: 'yes' },
    estimate_low: 38900, estimate_high: 44100,
  },
  {
    name: 'Priya Nair', phone: '+1-614-555-0177', email: 'pnair@example.com',
    captured_at: new Date('2026-07-11T18:47:03Z'), config_version: 3,
    answers: { roof_area: 900, material: 'metal_standing', pitch: 'low', layers: '0', stories: '1' },
    estimate_low: 12240, estimate_high: 15530,
  },
];

async function run() {
  await connectDB();

  await Config.deleteMany({});
  await Lead.deleteMany({});

  await Config.create(seedConfig);
  await Lead.insertMany(seedLeads);

  console.log('[seed] inserted 1 config (v3) and 3 leads');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
