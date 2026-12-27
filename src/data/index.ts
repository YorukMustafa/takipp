import { LocalStorageRepository } from './localStorageRepository';
import type { DataRepository } from './repository';

/**
 * Swap LocalStorageRepository with a FirebaseRepository or SupabaseRepository
 * implementing DataRepository when moving to cloud persistence.
 */
export const dataRepository: DataRepository = new LocalStorageRepository();

export * from './types';
export type { DataRepository } from './repository';
