import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { docComponents } from '@/components/docs';
import { ErrorLookup } from '@/components/error-lookup';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    ...docComponents,
    ErrorLookup,
    ...components,
  };
}
