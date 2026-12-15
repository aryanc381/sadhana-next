import bcrypt from 'bcryptjs';
import { Customer } from '../models/customer.model';
import { createToken } from '../auth';

const publicCustomer = (customer: any) => ({
  id: customer._id.toString(),
  name: customer.name,
  email: customer.email,
  phone_number: customer.phone_number,
  last_login_at: customer.last_login_at,
  created_at: customer.created_at,
  updated_at: customer.updated_at,
});

// Create a customer with a bcrypt password hash.
export const signup = async (data: { name: string; email: string; phone_number: string; password: string }) => {
  const email = data.email.toLowerCase();
  if (await Customer.exists({ email })) throw new Error('CUSTOMER_EXISTS');
  const password = await bcrypt.hash(data.password, 12);
  const customer = await Customer.create({ ...data, email, password });
  return { customer: publicCustomer(customer), token: createToken(customer._id.toString()) };
};

// Validate customer credentials and create a login token.
export const login = async (email: string, password: string) => {
  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) return null;
  customer.last_login_at = new Date();
  await customer.save();
  return { customer: publicCustomer(customer), token: createToken(customer._id.toString()) };
};

// Load a customer without exposing the password hash.
export const getCustomer = async (customerId: string) => {
  const customer = await Customer.findById(customerId);
  return customer ? publicCustomer(customer) : null;
};
