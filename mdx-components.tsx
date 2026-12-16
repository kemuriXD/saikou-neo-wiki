import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { docComponents } from '@/components/docs';
import { ErrorLookup } from '@/components/error-lookup';
import { SyncRules } from '@/components/sync-rules';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    ...docComponents,
    ErrorLookup,
    File,
    Files,
    Folder,
    SyncRules,
    TypeTable,
    ...components,
  };
}
