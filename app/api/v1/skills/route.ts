import { isText, reply, withAuth } from '@/lib/server/http';
import { createSkill, getSkills } from '@/lib/server/services/skills.service';

export const GET = withAuth(async ({ customerId }) => {
  try {
    return reply(200, { skills: await getSkills(customerId) });
  } catch {
    return reply(500, { message: 'Failed to get skills' });
  }
});

export const POST = withAuth(async ({ customerId, body }) => {
  const { name, description } = body;
  if (!isText(name) || !isText(description)) return reply(400, { message: 'name and description are required' });
  try {
    return reply(201, { skill: await createSkill(customerId, name, description) });
  } catch {
    return reply(500, { message: 'Failed to create skill' });
  }
});
