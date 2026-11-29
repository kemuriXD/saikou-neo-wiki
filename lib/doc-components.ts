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

export function isRemoteKey(name: string): name is RemoteKey {
  return Object.hasOwn(remoteKeys, name);
}

/**
 * Reads a key list such as "down down ok" or "down, ok". Throws on an unknown
 * name, so a typo fails the build instead of showing a blank key.
 */
export function parseKeys(keys: string): RemoteKey[] {
  return keys
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((name) => {
      const key = name.toLowerCase();
      if (!isRemoteKey(key)) {
        throw new Error(
          `Unknown remote key "${name}". Use one of: ${Object.keys(remoteKeys).join(', ')}.`,
        );
      }
      return key;
    });
}

/** What a screen reader hears for a run of keys, such as "Down, Down, OK". */
export function keysLabel(keys: RemoteKey[]): string {
  return keys.map((key) => remoteKeys[key]).join(', ');
}

export const devices = {
  tv: { label: 'TV', width: 1920, height: 1080 },
  phone: { label: 'Phone', width: 1080, height: 2400 },
} as const;

export type Device = keyof typeof devices;
