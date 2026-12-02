import { getDataSource } from '../data-source';
import { CrudService } from '../services/crud.service';
import { ApiError, errorResponse, positiveId } from './errors';
import type { Resource } from './resources';
type Context={params:Promise<{id:string}>};
export function handlers(resource:Resource) {
 const service=async()=>new CrudService(await getDataSource(),resource);
 const wrap=(fn:()=>Promise<Response>)=>fn().catch(errorResponse);
 const body=async(request:Request)=>{try{return await request.json();}catch{throw new ApiError(400,'JSON inválido');}};
 return {
  list:(request:Request)=>wrap(async()=>{
   const page=new URL(request.url).searchParams.get('page')??'1';
   const n=positiveId(page); if(n>1000000) throw new ApiError(400,'Página fuera de rango');
   return Response.json(await (await service()).list(n));
  }),
  create:(request:Request)=>wrap(async()=>{const data=await body(request);return Response.json({data:await(await service()).create(data)},{status:201});}),
  find:(_:Request,ctx:Context)=>wrap(async()=>{const id=positiveId((await ctx.params).id);return Response.json({data:await(await service()).find(id)});}),
  update:(request:Request,ctx:Context)=>wrap(async()=>{const id=positiveId((await ctx.params).id);const data=await body(request);return Response.json({data:await(await service()).update(id,data)});}),
  remove:(_:Request,ctx:Context)=>wrap(async()=>{const id=positiveId((await ctx.params).id);await(await service()).remove(id);return new Response(null,{status:204});}),
 };
}
