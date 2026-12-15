import { isValidObjectId } from 'mongoose';
import { DailyTicket } from '../models/daily-tickets.model';
import { Skill } from '../models/skills.model';
import { WeeklyGoal } from '../models/weekly-goals.model';

// Create a weekly goal, assign its skills, and create one ticket per day.
export const createWeeklyGoal = async (data: {
  customer_id: string;
  name: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  skill_ids?: string[];
}) => {
  const skill_ids = [...new Set(data.skill_ids ?? [])];
  const skills = await Skill.find({ customer_id: data.customer_id, _id: { $in: skill_ids } }, '_id');
  if (skills.length !== skill_ids.length) throw new Error('Invalid skill_ids');

  const week_number = (await WeeklyGoal.countDocuments({ customer_id: data.customer_id })) + 1;

  const weekly_goal = await WeeklyGoal.create({
    customer_id: data.customer_id,
    name: data.name,
    description: data.description,
    start_date: data.start_date,
    end_date: data.end_date,
    week_number,
    status: 'pending',
    skills: skills.map((skill) => skill._id),
  });

  const tickets = [];
  for (const date = new Date(data.start_date); date <= new Date(data.end_date); date.setUTCDate(date.getUTCDate() + 1)) {
    tickets.push({ customer_id: data.customer_id, date: new Date(date), status: 'pending', week_id: weekly_goal._id, tasks: [] });
  }

  await DailyTicket.insertMany(tickets);
  return { weekly_goal, daily_tickets_created: tickets.length };
};

export const getWeeklyGoals = (customerId: string, start_date?: string, end_date?: string) =>
  WeeklyGoal.find(
    {
      customer_id: customerId,
      ...(start_date && { start_date: new Date(start_date) }),
      ...(end_date && { end_date: new Date(end_date) }),
    },
    'name start_date end_date status',
  ).sort({ week_number: 1 });

export const assignSkill = async (customerId: string, weeklyGoalId: string, skillId: string) => {
  if (!isValidObjectId(weeklyGoalId) || !isValidObjectId(skillId)) {
    return null;
  }

  const [weeklyGoal, skill] = await Promise.all([
    WeeklyGoal.findOne({ _id: weeklyGoalId, customer_id: customerId }),
    Skill.findOne({ _id: skillId, customer_id: customerId }),
  ]);

  if (!weeklyGoal || !skill) return null;

  weeklyGoal.skills.push(skill._id);
  return weeklyGoal.save();
};

export const updateRoughIdea = (customerId: string, weeklyGoalId: string, rough_idea: string) =>
  isValidObjectId(weeklyGoalId)
    ? WeeklyGoal.findOneAndUpdate({ _id: weeklyGoalId, customer_id: customerId }, { rough_idea }, { new: true })
    : null;
