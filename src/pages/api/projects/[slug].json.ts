import type { APIRoute, InferGetStaticPropsType } from 'astro';
import { projectDetail } from '@/lib/data';
import { getProjects } from '@/lib/pages';
import { json } from '@/lib/resources';

export const getStaticPaths = async () => (await getProjects()).map((entry) => ({ params: { slug: entry.slug }, props: { entry } }));
export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = ({ props }) => json(projectDetail(props.entry));
