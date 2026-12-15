import { model, models, Schema } from 'mongoose';

const skillSchema = new Schema({
  customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
});

export const Skill = models.Skill || model('Skill', skillSchema, 'skills');
