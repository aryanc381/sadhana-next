import { model, models, Schema, type InferSchemaType, type Model } from 'mongoose';

const standupSchema = new Schema(
  {
    deadmiss: { type: [String], default: [] },
    wins: { type: [String], default: [] },
    losses: { type: [String], default: [] },
    supercut: { type: String, default: '' },
    presentation: { type: String, default: '' },
  },
  { _id: false },
);

const metricsSchema = new Schema(
  {
    total_tasks: { type: Number, default: 0 },
    completed_tasks: { type: Number, default: 0 },
    pending_tasks: { type: Number, default: 0 },
    growth_rate: { type: Number, default: 0 },
    verdict: { type: String, enum: ['success', 'failure'] },
  },
  { _id: false },
);

const weeklyGoalSchema = new Schema({
  customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  name: { type: String, required: true },
  description: { type: String, default: null },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  rough_idea: { type: String, default: null },
  week_number: {
    type: Number,
    required: true,
    validate: { validator: Number.isInteger, message: 'week_number must be an integer' },
  },
  status: {
    type: String,
    enum: ['pending', 'ongoing', 'success', 'failure'],
    default: 'pending',
  },
  skills: [{ type: Schema.Types.ObjectId, ref: 'Skill' }],
  standup: { type: standupSchema, default: null },
  metrics: { type: metricsSchema, default: null },
});

export const WeeklyGoal: Model<InferSchemaType<typeof weeklyGoalSchema>> =
  (models.WeeklyGoal as Model<InferSchemaType<typeof weeklyGoalSchema>> | undefined) ??
  model('WeeklyGoal', weeklyGoalSchema, 'weekly_goals');
