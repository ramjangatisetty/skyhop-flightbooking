import { NextRequest } from 'next/server';
import { SignInSchema } from '@/types/dto';
import { UserRepository } from '@/repositories';
import { verifyPassword, generateToken } from '@/lib/auth';
import { successResponse, errorResponse, validationError } from '@/lib/response';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = SignInSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const { email, password } = validation.data;

    const userRepo = new UserRepository();
    const user = await userRepo.findByEmail(email);

    if (!user || !user.password_hash) {
      return errorResponse('INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    const isValidPassword = await verifyPassword(password, user.password_hash);

    if (!isValidPassword) {
      return errorResponse('INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    const token = generateToken(user);

    const { password_hash, ...userWithoutPassword } = user;

    logger.info({ userId: user.id, email: user.email }, 'User signed in');

    return successResponse({
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    logger.error({ error }, 'Sign in error');
    return errorResponse('SIGNIN_ERROR', 'Failed to sign in', 500);
  }
}
