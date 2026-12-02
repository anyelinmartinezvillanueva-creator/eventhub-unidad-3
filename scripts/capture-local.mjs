import { chromium } from 'playwright';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
const out='evidencias/local';await mkdir(out,{recursive:true});
const base=process.env.BASE_URL||'http://localhost:3000';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1600,height:1100},deviceScaleFactor:2});
const records=[];
try{
 await page.goto(base);
 await page.screenshot({path:`${out}/01-consola.png`,fullPage:true});
 for(const [file,url,status] of [['02-sin-oracle','/api/salud',503],['03-reporte-desconocido','/api/reportes/no-existe',404],['04-id-invalido','/api/categorias/abc',400]]){
  await page.getByLabel('Ruta',{exact:true}).fill(url);
  const [response]=await Promise.all([page.waitForResponse(r=>r.url()===base+url),page.getByRole('button',{name:'Ejecutar →',exact:true}).click()]);
  const body=await response.json();
  await page.getByRole('button',{name:'Ejecutar →',exact:true}).waitFor();
  if(response.status()!==status)throw new Error(`${url}: ${response.status()}, esperado ${status}`);
  records.push({timestamp:new Date().toISOString(),url,status:response.status(),body});
  await page.screenshot({path:`${out}/${file}.png`,fullPage:true});
  await page.locator('.console').screenshot({path:`${out}/${file}-detalle.png`});
 }
 const verification=JSON.parse(await readFile(`${out}/verificacion.json`,'utf8'));
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 for(const [file,check,title] of [['05-pruebas','pruebas','Pruebas automatizadas'],['06-compilacion','compilacion','Compilación de producción']]){
  await page.setViewportSize({width:1400,height:650});
  const log=await readFile(`${out}/${check}.txt`,'utf8');
  const result=verification.find(r=>r.check===check);
  await page.setContent(`<html lang="es"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#edf2f1;color:#163c38;font-family:Arial;padding:50px}header{display:flex;justify-content:space-between;border-bottom:1px solid #bfceca;padding-bottom:24px}h1{font-size:36px;margin:30px 0 12px}p{font-size:18px;color:#58746c}small{font-size:14px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:21px/1.65 Consolas,monospace;background:#102d2c;color:#baebce;padding:32px;border-radius:12px}b{color:#158368}</style><header><strong>EVENTHUB / UNIDAD III</strong><small>REGISTRO LOCAL DE EJECUCIÓN</small></header><h1>${title}</h1><p>Comando real: <b>${escape(result.command)}</b> · Código de salida: ${result.exitCode}</p><p><small>Inicio UTC: ${result.startedAt}. Pruebas con dobles del acceso a datos; sin conexión Oracle.</small></p><pre>${escape(log.replace(/\x1b\[[0-9;]*m/g,''))}</pre></html>`);
  await page.screenshot({path:`${out}/${file}.png`,fullPage:true});
 }
 await writeFile(`${out}/http-local.json`,JSON.stringify(records,null,2));
 console.log('Capturas PNG locales originales guardadas (3200 px de ancho).');
}finally{await browser.close();}
