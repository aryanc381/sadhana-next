import { Skill } from '../models/skills.model';

// Get skills owned by a customer.
export const getSkills = (customerId: string) => Skill.find({ customer_id: customerId }).sort({ name: 1 });

// Create or return a skill owned by a customer.
export const createSkill = (customerId: string, name: string, description: string) =>
  Skill.findOneAndUpdate(
    { customer_id: customerId, name },
    { $setOnInsert: { customer_id: customerId, name, description } },
    { new: true, upsert: true },
  );
