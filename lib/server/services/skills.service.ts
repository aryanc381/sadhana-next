import { db } from '../db';

export const getSkills = (customerId: string) =>
  db.skill.findMany({ where: { customer_id: customerId }, orderBy: { name: 'asc' } });

// Create a skill, or return the existing one with the same name.
export const createSkill = (customerId: string, name: string, description: string) =>
  db.skill.upsert({
    where: { customer_id_name: { customer_id: customerId, name } },
    update: {},
    create: { customer_id: customerId, name, description },
  });
