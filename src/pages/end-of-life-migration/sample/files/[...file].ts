/**
 * The fictional estate's files, served as plain text so anyone can check the
 * SHA-256 printed on /end-of-life-migration/sample/ and re-run the MIT kits on
 * the same bytes. DEMO: fictional company, synthetic data.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { ESTATE } from '../../_sample/sample';

export const getStaticPaths = (() =>
  ESTATE.map((f) => ({
    params: { file: f.path },
    props: { text: f.text }
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(props.text as string, {
    headers: { 'content-type': 'text/plain; charset=utf-8' }
  });
