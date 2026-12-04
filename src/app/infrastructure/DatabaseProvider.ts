import type { IGameRepository } from '../domain/repositories/IGameRepository';
import { getSupabaseClient, isPostgresConfigured } from './database/supabaseClient';
import { LocalStorageGameRepository } from './repositories_impl/LocalStorageGameRepository';
import { PostgresGameRepository } from './repositories_impl/PostgresGameRepository';

const local = new LocalStorageGameRepository(window.localStorage);

export const gameRepository: IGameRepository = isPostgresConfigured
  ? new PostgresGameRepository(local, getSupabaseClient)
  : local;
