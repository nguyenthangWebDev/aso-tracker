import { common } from './common';
import { home } from './home';
import { charts } from './charts';
import { ideas } from './ideas';
import { app } from './app';
import { auth } from './auth';
import { pricing } from './pricing';
import { tools } from './tools';
import { help } from './help';
import { rising } from './rising';

/** English source of truth. Every other locale must match this shape (checked by tsc). */
export const en = { common, home, charts, ideas, app, auth, pricing, tools, help, rising };
