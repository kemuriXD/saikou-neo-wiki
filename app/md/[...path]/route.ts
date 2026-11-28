import { notFound } from 'next/navigation';
import { textFiles } from '@/lib/llms';

// Next can't put <page>.md beside the page routes, so the files are built
// under /wiki/md and scripts/move-output.mjs moves them up to /wiki.
export const revalidate = false;
export const dynamicParams = false;

export async function GET(_request: Request, ctx: RouteContext<'/md/[...path]'>) {
  const { path } = await ctx.params;
  const response = await textFiles.serve(`/${path.join('/')}`);
  if (!response) notFound();
  return response;
}

export async function generateStaticParams() {
  const files = await textFiles.files();
  return files.map((file) => ({ path: file.slice(1).split('/') }));
}
