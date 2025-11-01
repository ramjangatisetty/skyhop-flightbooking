import { NextRequest } from 'next/server';
import { SignUpSchema } from '@/types/dto';
import { UserRepository } from '@/repositories';
import { hashPassword, generateToken } from '@/lib/auth';
import { successResponse, errorResponse, validationError } from '@/lib/response';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = SignUpSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const { name, email, password, role = 'CUSTOMER' } = validation.data;

    const userRepo = new UserRepository();

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      return errorResponse('EMAIL_EXISTS', 'Email already registered', 400);
    }

    const passwordHash = await hashPassword(password);

    const user = await userRepo.create({
      name,
      email,
      role,
      password_hash: passwordHash,
    });

    const token = generateToken(user);

    const { password_hash, ...userWithoutPassword } = user;

    logger.info({ userId: user.id, email: user.email }, 'User signed up');

    return successResponse({
      token,
      user: userWithoutPassword,
    }, undefined);
  } catch (error) {
    logger.error({ error }, 'Sign up error');
    return errorResponse('SIGNUP_ERROR', 'Failed to sign up', 500);
  }
}
