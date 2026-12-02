import { inspect } from 'node:util';
import { env } from './env.lib';

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

export function createLogger(context: string) {
  function log(level: LogLevel, message: string, details?: unknown): void {
    if (level === 'DEBUG' && !env.DEBUG) return;
    const output = `[${new Date().toISOString()}] [${level}] [${context}] ${message}`;
    const detailText = details === undefined ? '' : ` ${inspect(details, { depth: 4 })}`;
    if (level === 'ERROR') console.error(output + detailText);
    else if (level === 'WARN') console.warn(output + detailText);
    else console.log(output + detailText);
  }

  return {
    debug: (message: string, details?: unknown) => log('DEBUG', message, details),
    info: (message: string, details?: unknown) => log('INFO', message, details),
    warn: (message: string, details?: unknown) => log('WARN', message, details),
    error: (message: string, details?: unknown) => log('ERROR', message, details),
  };
}
