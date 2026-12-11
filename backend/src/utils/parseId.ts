import { AppError } from '../middlewares/errorHandler';

export function parsePositiveIntId(
  rawId: string | string[] | undefined,
  label = 'ID'
): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `Invalid ${label}`);
  }
  return id;
}