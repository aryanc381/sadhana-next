import { reply } from '@/lib/server/http';

export const GET = () => reply(200, { msg: 'sadhana-api is online' });
