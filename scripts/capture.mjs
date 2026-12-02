import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Solo registra resultados REALES del servidor. No contiene modo simulado.
const base = process.env.BASE_URL || 'http://localhost:3000';
const out = path.resolve('evidencias/oracle');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1600,height:1050},deviceScaleFactor:2});
const records=[];
const made=[];
let seq=0;
async function request(label,method,url,body,expected){
 await page.goto(base);
 await page.getByLabel('Método',{exact:true}).selectOption(method);
 await page.getByLabel('Ruta',{exact:true}).fill(url);
 if(body)await page.getByLabel('Cuerpo JSON',{exact:true}).fill(JSON.stringify(body,null,2));
 const [response]=await Promise.all([
  page.waitForResponse(r=>r.url()===new URL(url,base).href && r.request().method()===method),
  page.getByRole('button',{name:'Ejecutar →',exact:true}).click(),
 ]);
 const text=await response.text();let data;
 try{data=JSON.parse(text);}catch{data=text;}
 await page.getByRole('button',{name:'Ejecutar →',exact:true}).waitFor();
 const file=`${String(++seq).padStart(2,'0')}-${label}.png`;
 await page.screenshot({path:path.join(out,file),fullPage:true});
 records.push({timestamp:new Date().toISOString(),method,url,status:response.status(),body,response:data,capture:file});
 await writeFile(path.join(out,'peticiones.json'),JSON.stringify(records,null,2));
 if(response.status()!==expected)throw new Error(`${method} ${url}: esperado ${expected}, recibido ${response.status()}. Revisa peticiones.json.`);
 return data;
}
try{
 await request('conexion','GET','/api/salud',null,200);
 const organizer=Number(process.env.ID_ORGANIZADOR);
 if(!Number.isSafeInteger(organizer)||organizer<=0)throw new Error('Define ID_ORGANIZADOR con un usuario ORGANIZADOR existente. Consulta README.');
 const suffix=Date.now().toString(36);
 const values={
  categorias:{nombre:`U3-${suffix}`},
  sedes:{nombre:`Sede U3 ${suffix}`,direccion:'Querétaro, datos de prueba',capacidad:1200},
  'tipos-boleto':{nombre:`U3-${suffix}`},
 };
 const pk={categorias:'id_categoria',sedes:'id_sede','tipos-boleto':'id_tipo_boleto',eventos:'id_evento',ofertas:'id_oferta'};
 const ids={};
 for(const resource of ['categorias','sedes','tipos-boleto','eventos','ofertas']){
  if(resource==='eventos')values.eventos={id_organizador:organizer,id_sede:ids.sedes,id_categoria:ids.categorias,nombre:`Evento U3 ${suffix}`,fecha_inicio:'2026-12-12T18:00:00Z',fecha_fin:'2026-12-12T23:00:00Z',aforo:1000,comision_pct:5,estado:'PUBLICADO'};
  if(resource==='ofertas')values.ofertas={id_evento:ids.eventos,id_tipo_boleto:ids['tipos-boleto'],precio:350,beneficios:'Prueba automatizada U3',cupo:800};
  const created=await request(`${resource}-post`,'POST',`/api/${resource}`,values[resource],201);
  const id=created.data[pk[resource]];ids[resource]=id;made.push([resource,id]);
  await request(`${resource}-lista`,'GET',`/api/${resource}`,null,200);
  await request(`${resource}-detalle`,'GET',`/api/${resource}/${id}`,null,200);
  const updated=resource==='ofertas'?{...values[resource],precio:375}:{...values[resource],nombre:values[resource].nombre+' X'};
  await request(`${resource}-put`,'PUT',`/api/${resource}/${id}`,updated,200);
 }
 for(const report of ['eventos-detalle','ofertas-detalle','eventos-categorias','aforo-sedes','ofertas-categorias'])await request(report,'GET',`/api/reportes/${report}`,null,200);
 while(made.length){const [resource,id]=made.at(-1);await request(`${resource}-delete`,'DELETE',`/api/${resource}/${id}`,null,204);made.pop();}
 console.log(`Evidencia Oracle completa: ${records.length} peticiones y PNG originales en ${out}`);
} finally {
 // Intenta limpiar únicamente los IDs que creó esta ejecución, incluso ante errores.
 for(const [resource,id] of made.reverse()){
  try{const response=await fetch(`${base}/api/${resource}/${id}`,{method:'DELETE'});console.log(`Limpieza ${resource}/${id}: ${response.status}`);}catch{console.error(`Limpieza pendiente: ${resource}/${id}`);}
 }
 await browser.close();
}
