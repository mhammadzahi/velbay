import { areaData } from '@/lib/data';
import { getAreas } from '@/lib/pages';
import { json } from '@/lib/resources';

export const GET = async () => json({ areas: (await getAreas()).map(areaData) });
