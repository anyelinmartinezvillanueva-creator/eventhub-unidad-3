import { handlers } from '@/lib/handlers';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const h=handlers('tipos-boleto');
export const GET=h.list;
export const POST=h.create;
