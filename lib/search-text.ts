import { asMarkdown } from 'fumadocs-core/server';
import { parseKey, remoteKeys, settingSteps } from './doc-components.ts';

// Fumadocs only uses what a component returns as text if it calls asMarkdown().
function searchText<Props>(text: (props: Props) => string) {
  return function SearchText(props: Props) {
    asMarkdown();
    return text(props);
  };
}

/**
 * The plain text search keeps for each component. source.config.ts replaces
 * every other component with its content. Pages must not import the ones
 * listed here, because an import wins over this list. Add them to
 * mdx-components.tsx instead.
 */
export const searchComponents = {
  DeviceFrame: searchText(({ caption }: { caption?: string }) => caption ?? ''),
  File: searchText(({ name }: { name: string }) => name),
  Key: searchText(({ name }: { name: string }) => remoteKeys[parseKey(name)]),
  Planned: searchText(({ children }: { children?: string }) => (children ? `(${children})` : '')),
  SettingPath: searchText(({ path }: { path: string }) => settingSteps(path).join(' › ')),
  TypeTable: searchText(({ type }: { type: object }) => Object.keys(type).join(', ')),
};
