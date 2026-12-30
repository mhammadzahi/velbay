import { json } from '@/lib/resources';
import { aiTraining } from '@/lib/site';

/** https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/ */
export const GET = () => json([{ location: '/', 'tdm-reservation': aiTraining === 'deny' ? 1 : 0 }]);
