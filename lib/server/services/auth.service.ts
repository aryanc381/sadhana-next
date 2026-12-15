import bcrypt from 'bcryptjs';
import { db } from '../db';
import { createToken } from '../auth';

type CustomerRow = NonNullable<Awaited<ReturnType<typeof db.customer.findUnique>>>;

const publicCustomer = (customer: CustomerRow) => ({
  id: customer.id,
  name: customer.name,
  email: customer.email,
  phone_number: customer.phone_number,
  last_login_at: customer.last_login_at,
  created_at: customer.created_at,
  updated_at: customer.updated_at,
});

// Create a customer with a bcrypt password hash. Throws P2002 if the email exists.
export const signup = async (data: { name: string; email: string; phone_number: string; password: string }) => {
  const password = await bcrypt.hash(data.password, 12);
  const customer = await db.customer.create({
    data: { name: data.name, email: data.email.toLowerCase(), phone_number: data.phone_number, password },
  });
  return { customer: publicCustomer(customer), token: createToken(customer.id) };
};

// Validate customer credentials and create a login token.
export const login = async (email: string, password: string) => {
  const found = await db.customer.findUnique({ where: { email: email.toLowerCase() } });
  if (!found || !(await bcrypt.compare(password, found.password))) return null;
  const customer = await db.customer.update({ where: { id: found.id }, data: { last_login_at: new Date() } });
  return { customer: publicCustomer(customer), token: createToken(customer.id) };
};

// Load a customer without exposing the password hash.
export const getCustomer = async (customerId: string) => {
  const customer = await db.customer.findUnique({ where: { id: customerId } });
  return customer ? publicCustomer(customer) : null;
};
