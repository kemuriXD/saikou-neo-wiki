// What the Worker gets from wrangler.jsonc, kept apart from index.ts because
// the Workers runtime treats every export of the main module as an entry point.

export const MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast';

export interface Env {
  ASSETS: { fetch(input: Request | URL | string): Promise<Response> };
  AI: { run(model: string, input: object): Promise<unknown> };
  ASK_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  ASK_BUDGET: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(input: string): Promise<Response> };
  };
}
