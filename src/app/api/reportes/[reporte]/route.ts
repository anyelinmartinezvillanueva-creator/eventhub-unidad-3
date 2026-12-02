import { getDataSource } from '@/data-source';
import { reportQueries, ReportsService, type Report } from '@/services/reports.service';
import { errorResponse, ApiError } from '@/lib/errors';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(_:Request,context:{params:Promise<{reporte:string}>}) {
 try {
  const {reporte}=await context.params;
  if(!Object.hasOwn(reportQueries,reporte)) throw new ApiError(404,'Reporte no encontrado');
  return Response.json({data:await new ReportsService(await getDataSource()).run(reporte as Report)});
 } catch(error) { return errorResponse(error); }
}
