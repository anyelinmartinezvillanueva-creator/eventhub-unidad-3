import { handlers } from '@/lib/handlers';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const h=handlers('eventos');
export const GET=h.list;
export const POST=h.create;
