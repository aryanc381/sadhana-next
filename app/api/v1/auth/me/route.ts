import { reply, withAuth } from '@/lib/server/http';
import { getCustomer } from '@/lib/server/services/auth.service';

export const GET = withAuth(async ({ customerId }) => {
  const customer = await getCustomer(customerId);
  return reply(customer ? 200 : 401, customer ? { customer } : { message: 'Customer not found' });
});
