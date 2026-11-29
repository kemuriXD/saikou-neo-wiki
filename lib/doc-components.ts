// Plain data and parsing for the doc components in components/docs/, kept
// free of JSX so the node tests can run it.

/** Splits "Settings › Account › Update AniList" into its steps. ">" works too. */
export function settingSteps(path: string): string[] {
  return path
    .split(/[›>]/)
    .map((step) => step.trim())
    .filter(Boolean);
}

export const remoteKeys = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  ok: 'OK',
  'hold-ok': 'Hold OK',
  back: 'Back',
  'play-pause': 'Play/Pause',
} as const;

export type RemoteKey = keyof typeof remoteKeys;

/** Reads one key name, in any case. Throws on a typo so the build fails. */
export function parseKey(name: string): RemoteKey {
  const key = name.trim().toLowerCase();
  if (!Object.hasOwn(remoteKeys, key)) {
    throw new Error(
      `Unknown remote key "${name}". Use one of: ${Object.keys(remoteKeys).join(', ')}.`,
    );
  }
  return key as RemoteKey;
}

/** The rows of the remote legend, in the order they're shown. */
export const remoteRows = {
  dpad: { keys: ['up', 'down', 'left', 'right'], action: 'Move around' },
  ok: { keys: ['ok'], action: 'Select' },
  'hold-ok': { keys: ['hold-ok'], action: 'More options' },
  back: { keys: ['back'], action: 'Go back' },
  'play-pause': { keys: ['play-pause'], action: 'Play or pause' },
} as const satisfies Record<string, { keys: RemoteKey[]; action: string }>;

export type RemoteRow = keyof typeof remoteRows;

/**
 * Picks legend rows from a list such as "dpad ok back", split by spaces or
 * commas. No list means every row. Rows keep the legend's order.
 */
export function parseRows(rows?: string): RemoteRow[] {
  const all = Object.keys(remoteRows) as RemoteRow[];
  if (rows === undefined) return all;
  const wanted = rows
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((name) => {
      const row = name.toLowerCase();
      if (!Object.hasOwn(remoteRows, row)) {
        throw new Error(`Unknown remote row "${name}". Use one of: ${all.join(', ')}.`);
      }
      return row as RemoteRow;
    });
  return all.filter((row) => wanted.includes(row));
}

export const devices = {
  tv: { width: 1920, height: 1080 },
  phone: { width: 1080, height: 2340 },
} as const;

export type Device = keyof typeof devices;
