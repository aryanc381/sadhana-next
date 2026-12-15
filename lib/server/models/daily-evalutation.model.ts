import { model, models, Schema, type InferSchemaType, type Model } from 'mongoose';

const skillMetricSchema = new Schema(
  {
    skillId: { type: Schema.Types.ObjectId, ref: 'Skill', required: true },
    total_tasks: { type: Number, default: 0 },
    completed_tasks: { type: Number, default: 0 },
    pending_tasks: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    verdict: { type: String, enum: ['success', 'fail'] },
  },
  { _id: false },
);

const overallMetricSchema = new Schema(
  {
    total_tasks: { type: Number, default: 0 },
    completed_tasks: { type: Number, default: 0 },
    pending_tasks: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    verdict: { type: String, enum: ['success', 'fail'] },
  },
  { _id: false },
);

const evalLoopSchema = new Schema(
  {
    mistakes: { type: String, required: false },
    improvements: { type: String, required: false }
  }
)

const dailyEvaluationSchema = new Schema({
  customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  metrics: {
    overall: { type: overallMetricSchema, required: true },
    skill: { type: [skillMetricSchema], default: [] },
  },
  eval_loop: { type: [evalLoopSchema], default: [] },
  status: { type: Boolean, default: false },
});

export const DailyEvaluation: Model<InferSchemaType<typeof dailyEvaluationSchema>> =
  (models.DailyEvaluation as Model<InferSchemaType<typeof dailyEvaluationSchema>> | undefined) ??
  model('DailyEvaluation', dailyEvaluationSchema, 'daily_evaluations');
