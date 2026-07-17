import { AsyncLocalStorage } from "node:async_hooks";
import type { Logger } from "pino";
import { logger } from "./logger";

interface RequestContext {
  referenceNumber: string;
  logger: Logger;
}

const storage = new AsyncLocalStorage<RequestContext>();

export const runWithContext = (context: RequestContext, next: () => void) =>
  storage.run(context, next);

export const getLogger = (): Logger => storage.getStore()?.logger ?? logger;

export const getReferenceNumber = (): string | undefined =>
  storage.getStore()?.referenceNumber;
