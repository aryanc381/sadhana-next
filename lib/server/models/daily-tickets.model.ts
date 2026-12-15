import { model, models, Schema, type InferSchemaType, type Model } from 'mongoose';

const taskSchema = new Schema({
  task_name: { type: String, required: true },
  task_description: { type: String, default: '' },
  skill_id: { type: Schema.Types.ObjectId, ref: 'Skill', required: true },
  status: {
    type: String,
    enum: ['pending', 'completed', 'missed'],
    default: 'pending',
  },
  created_at: { type: Date, default: Date.now },
  completed_at: { type: Date, default: null },
});

const dailyTicketSchema = new Schema({
  customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  date: { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'ongoing', 'elapsed'],
    default: 'pending',
  },
  week_id: { type: Schema.Types.ObjectId, ref: 'WeeklyGoal', required: true },
  evaluation_id: { type: Schema.Types.ObjectId, ref: 'DailyEvaluation', default: null },
  tasks: { type: [taskSchema], default: [] },
});

export const DailyTicket: Model<InferSchemaType<typeof dailyTicketSchema>> =
  (models.DailyTicket as Model<InferSchemaType<typeof dailyTicketSchema>> | undefined) ??
  model('DailyTicket', dailyTicketSchema, 'daily_tickets');
