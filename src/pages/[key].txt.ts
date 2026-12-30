import { indexNowKey } from '@/lib/site';
import { text } from '@/lib/resources';

/** IndexNow ownership file: https://www.indexnow.org/documentation */
export const getStaticPaths = () => [{ params: { key: indexNowKey } }];
export const GET = () => text(indexNowKey);
