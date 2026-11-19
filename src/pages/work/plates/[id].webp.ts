/**
 * /work/plates/<id>.webp — the dated product captures on /work/.
 *
 * Each plate is kept in source as base64 text (src/pages/work/_plates/<id>.b64)
 * so the release patch stays text-only, and is written out here as a real WebP
 * at build time. To re-capture: services/tools/shot.mjs against the live page,
 * crop to 16:10, encode 960x600 WebP, base64 it into _plates/, and change the
 * plate's `captured` date in components/work/WorkData.ts the same day.
 */
import type { APIRoute, GetStaticPaths } from 'astro';

const sources = import.meta.glob('../_plates/*.b64', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

const plates = Object.fromEntries(
  Object.entries(sources).map(([file, b64]) => [
    file
      .split('/')
      .pop()!
      .replace(/\.b64$/, ''),
    b64.trim()
  ])
);

export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(plates).map((id) => ({ params: { id } }));

export const GET: APIRoute = ({ params }) => {
  const b64 = plates[String(params.id)];
  if (!b64) return new Response(null, { status: 404 });
  return new Response(Buffer.from(b64, 'base64'), {
    headers: { 'Content-Type': 'image/webp' }
  });
};
