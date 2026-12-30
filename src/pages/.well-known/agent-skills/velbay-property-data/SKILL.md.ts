import { skillMd } from '@/lib/docs/skill';
import { markdown } from '@/lib/resources';

export const GET = () => markdown(skillMd);
