import { notice, projectSummary } from '@/lib/data';
import { getProjects } from '@/lib/pages';
import { json } from '@/lib/resources';

export const GET = async () => json({ projects: (await getProjects()).map(projectSummary), notice });
