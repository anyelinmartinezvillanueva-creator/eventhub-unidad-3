import { getDataSource } from '@/data-source';
import { errorResponse } from '@/lib/errors';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET() {
 try {
  const db=await getDataSource();
  const rows=await db.query('SELECT COUNT(*) AS "categorias" FROM CATEGORIA');
  return Response.json({estado:'conectado',motor:'Oracle',modo:'thin',synchronize:false,data:rows});
 } catch(error) { return errorResponse(error); }
}
