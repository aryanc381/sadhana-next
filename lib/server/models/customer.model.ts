import { model, models, Schema, type InferSchemaType, type Model } from 'mongoose';

const customerSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone_number: { type: String, required: true },
  password: { type: String, required: true, select: false },
  last_login_at: { type: Date, default: null },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

export const Customer: Model<InferSchemaType<typeof customerSchema>> =
  (models.Customer as Model<InferSchemaType<typeof customerSchema>> | undefined) ??
  model('Customer', customerSchema, 'customers');
