import { model, models, Schema, type InferSchemaType, type Model } from 'mongoose';

const skillSchema = new Schema({
  customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
});

export const Skill: Model<InferSchemaType<typeof skillSchema>> =
  (models.Skill as Model<InferSchemaType<typeof skillSchema>> | undefined) ??
  model('Skill', skillSchema, 'skills');
