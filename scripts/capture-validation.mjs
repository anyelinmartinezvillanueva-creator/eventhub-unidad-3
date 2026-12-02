import { chromium } from 'playwright';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const base=process.env.BASE_URL||'http://127.0.0.1:3002';
const out='evidencias/validacion';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1600,height:1050},deviceScaleFactor:2});
const records=[];
try {
  const categoryResponse=await fetch(base+'/api/categorias');
  if(!categoryResponse.ok)throw new Error('Oracle debe estar conectado antes de verificar errores.');
  const category=(await categoryResponse.json()).data.find(row=>row.nombre==='Cultural');
  if(!category)throw new Error('Falta la categoría demo Cultural.');
  const cases=[
    ['id-invalido','GET','/api/categorias/abc',null,400],
    ['reporte-inexistente','GET','/api/reportes/no-existe',null,404],
    ['registro-inexistente','GET','/api/categorias/999999999',null,404],
    ['campo-ajeno','POST','/api/categorias',{nombre:'Rechazar',campo_interno:true},400],
    ['nombre-duplicado','POST','/api/categorias',{nombre:'Cultural'},409],
    ['categoria-en-uso','DELETE',`/api/categorias/${category.id_categoria}`,null,409],
  ];
  for(const [label,method,url,body,expected] of cases){
    await page.goto(base);
    await page.getByLabel('Método',{exact:true}).selectOption(method);
    await page.getByLabel('Ruta',{exact:true}).fill(url);
    if(body)await page.getByLabel('Cuerpo JSON',{exact:true}).fill(JSON.stringify(body,null,2));
    const [response]=await Promise.all([
      page.waitForResponse(r=>r.url()===new URL(url,base).href&&r.request().method()===method),
      page.getByRole('button',{name:'Ejecutar →',exact:true}).click(),
    ]);
    const data=await response.json();
    await page.getByRole('button',{name:'Ejecutar →',exact:true}).waitFor();
    if(response.status()!==expected)throw new Error(`${method} ${url}: ${response.status()}, esperado ${expected}`);
    const file=`${label}.png`;
    await page.locator('.console').screenshot({path:`${out}/${file}`});
    records.push({timestamp:new Date().toISOString(),method,url,body,status:response.status(),response:data,capture:file});
    await writeFile(`${out}/peticiones.json`,JSON.stringify(records,null,2));
  }
  const verification=JSON.parse(await readFile('evidencias/local/verificacion.json','utf8'));
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  for(const check of verification){
    if(check.exitCode!==0)throw new Error('Hay comprobaciones locales fallidas.');
    const log=await readFile(`evidencias/local/${check.check}.txt`,'utf8');
    await page.setContent(`<html lang="es"><meta charset="utf-8"><style>body{margin:0;padding:45px;background:#edf4f1;color:#183c3c;font:22px Arial}h1{font-size:34px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#102d2c;color:#c4edda;padding:30px;font:19px/1.6 Consolas,monospace}p{font-size:18px}</style><h1>EventHub / ${escape(check.command)}</h1><p>Registro real de ejecución. Inicio UTC: ${check.startedAt}. Código de salida: ${check.exitCode}.</p><pre>${escape(log.replace(/\x1b\[[0-9;]*m/g,''))}</pre></html>`);
    await page.screenshot({path:`${out}/${check.check}.png`,fullPage:true});
  }
  console.log(`${records.length} casos HTTP de validación aprobados; tres capturas de registros reales.`);
}finally{await browser.close();}
