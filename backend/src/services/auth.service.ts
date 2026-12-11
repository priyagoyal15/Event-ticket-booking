import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../middlewares/errorHandler';

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, 'Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: 'USER',
    });

    const { password: _, ...safeUser } = user;
    return safeUser;
  },
};