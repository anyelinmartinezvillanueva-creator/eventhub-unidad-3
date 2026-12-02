"""Genera un informe con los PNG originales, sin redimensionar sus píxeles.
Requisitos: python -m pip install reportlab pillow
Ejecutar desde la carpeta del proyecto: python scripts/report.py
"""
from pathlib import Path
import json
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import os
import reportlab

fonts=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
fallback=Path(reportlab.__file__).parent/'fonts'
pdfmetrics.registerFont(TTFont('Helvetica',str(fonts/'arial.ttf' if (fonts/'arial.ttf').exists() else fallback/'Vera.ttf')))
pdfmetrics.registerFont(TTFont('Helvetica-Bold',str(fonts/'arialbd.ttf' if (fonts/'arialbd.ttf').exists() else fallback/'VeraBd.ttf')))
pdfmetrics.registerFontFamily('Helvetica',normal='Helvetica',bold='Helvetica-Bold',italic='Helvetica',boldItalic='Helvetica-Bold')

ROOT=Path(__file__).resolve().parents[1]
LOCAL=ROOT/'evidencias/local'
ORACLE=ROOT/'evidencias/oracle'
OUT=ROOT.parent/'EventHub_Unidad_III_Evidencias.pdf'
VALID=ROOT/'evidencias/validacion'
ENV=ROOT/'evidencias/entorno'
records=json.loads((ORACLE/'peticiones.json').read_text(encoding='utf-8'))
schema=json.loads((ORACLE/'esquema.json').read_text(encoding='utf-8'))
assert len(records)==31 and all(r['status'] in (200,201,204) for r in records)
INK=HexColor('#183c3c');MUTED=HexColor('#5b7371');GREEN=HexColor('#13785f');PALE=HexColor('#edf4f1');GOLD=HexColor('#ad7c17')
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=0)
c.setTitle('EventHub - Unidad III - Implementación y evidencia real en Oracle')
c.setAuthor('Equipo EventHub')
page=0

def start(title,land=False):
 global page,W,H,y
 W,H=landscape(A4) if land else A4;c.setPageSize((W,H));page+=1
 c.setFillColor(INK);c.rect(0,H-78,W,78,fill=1,stroke=0)
 c.setFillColor(HexColor('#9ddcc7'));c.setFont('Helvetica-Bold',8);c.drawString(42,H-27,'EVENTHUB / BASES DE DATOS EN LA NUBE')
 c.setFillColor(white);c.setFont('Helvetica-Bold',17);c.drawString(42,H-54,title)
 c.setFillColor(MUTED);c.setFont('Helvetica',8);c.drawString(42,24,'UTEQ · LITIID001 · Unidad III · 1 de diciembre de 2026');c.drawRightString(W-42,24,str(page))
 y=H-105
def para(text,size=10.5,color=INK,space=12):
 global y
 p=Paragraph(text,ParagraphStyle('p',fontName='Helvetica',fontSize=size,leading=size*1.5,textColor=color))
 _,h=p.wrap(W-84,H);p.drawOn(c,42,y-h);y-=h+space
def heading(text):
 global y
 y-=4;para(text,13,GREEN,9)
def table(rows,widths):
 global y
 style=ParagraphStyle('t',fontName='Helvetica',fontSize=9,leading=13,textColor=INK)
 ts=[[Paragraph(escape(str(cell)).replace('\n','<br/>'),style) for cell in row] for row in rows]
 t=Table(ts,colWidths=widths,hAlign='LEFT')
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#d8e9e1')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),9),('LINEBELOW',(0,0),(-1,-1),.4,HexColor('#ceded7'))]))
 _,h=t.wrap(W-84,H);t.drawOn(c,42,y-h);y-=h+18
def end():
 if y<45:raise RuntimeError(f'Contenido fuera del margen en página {page}: {y}')
 c.showPage()
def figure(file,title,caption):
 global y
 img=ImageReader(str(file));iw,ih=img.getSize()
 start(title,ih<iw*1.1)
 para(caption,10,MUTED,10)
 maxw=W-84;maxh=y-55;scale=min(maxw/iw,maxh/ih)
 dw,dh=iw*scale,ih*scale
 c.drawImage(img,(W-dw)/2,y-dh,width=dw,height=dh,mask='auto');y-=dh
 end()

start('Proyecto integrador / Unidad III')
para('UNIVERSIDAD TECNOLÓGICA DE QUERÉTARO',11,GREEN,24)
para('EventHub',43,INK,4)
para('API Next.js sobre Oracle Autonomous Database',19,INK,24)
para('Implementación, pruebas y evidencia de integración',12,MUTED,24)
table([['Asignatura','Bases de Datos en la Nube'],['Programa','Ingeniería en Tecnologías de la Información e Innovación Digital'],['Docente','Brandon Efren Venegas Olvera'],['Integrantes','Anyelin Martínez Villanueva\nJuan Antonio Nuñez Ortiz\nDiego Pérez Mendoza'],['Grupo','LITIID001'],['Entrega prevista','4 de diciembre de 2026, 23:59, hora del centro de México']],[115,W-199])
heading('Integración verificada en Oracle')
para('Base EVENTHUB independiente, nueve tablas con datos y conexión por VPN y wallet mTLS. Se ejecutaron 31 peticiones de integración: conexión, 25 operaciones CRUD y cinco consultas INNER JOIN. También aprobaron 34 pruebas automatizadas, la revisión de tipos y la compilación.',11,GOLD)
para('Las capturas muestran respuestas reales del servicio. Se conservan los PNG originales y los registros JSON de ejecución, sin incluir contraseñas ni archivos de la wallet.',10.5,MUTED)
end()

start('01 / Alcance y criterios de evaluación')
heading('Objetivo')
para('Exponer los datos del proyecto EventHub mediante Route Handlers de Next.js, utilizando TypeORM y el driver oracledb en modo thin. La conexión está preparada para VPN y wallet mTLS, con synchronize:false.')
heading('Relación con las unidades anteriores')
para('De la Unidad I se retoman el modelo Oracle de eventos, catálogos y ofertas. Se cotejaron sus páginas 3 a 7 con el archivo drawio más reciente del equipo. La Unidad II implementa accesos mediante QR en MongoDB; aporta contexto del dominio y no se modifica ni se usa como prueba de Oracle.')
table([['Criterio','Puntos','Implementación / verificación'],['Conexión VPN + wallet','10','HTTP 200 real; túnel activo y wallet mTLS.'],['Cinco CRUD completos','60','25 operaciones ejecutadas contra Oracle.'],['Cinco INNER JOIN','15','Cinco consultas reales con HTTP 200 y datos.'],['Mapper a DTO','8','Listas de campos permitidos; hash excluido. Verificado localmente.'],['Testing automatizado','7','34 pruebas aprobadas, incluidos éxito y error por consulta.']],[135,50,W-269])
para('La tabla documenta la cobertura de los criterios; la calificación corresponde al docente. La evidencia visual y los registros de cada petición se incluyen en los anexos.',10,GOLD)
end()

start('02 / Arquitectura y modelo de datos')
heading('Recorrido de una petición')
para('<b>Cliente / consola web → Route Handler → service → TypeORM → oracledb thin → Oracle.</b> El retorno pasa por un mapper antes de construir la respuesta JSON. Los errores se convierten a códigos HTTP sin publicar mensajes internos del driver.')
table([['Tabla Oracle','PK identity','Relación'],['CATEGORIA','ID_CATEGORIA','Catálogo de eventos'],['SEDE','ID_SEDE','Ubicación del evento'],['TIPO_BOLETO','ID_TIPO_BOLETO','Clasificación de ofertas'],['EVENTO','ID_EVENTO','Categoría, sede y organizador'],['OFERTA_BOLETO','ID_OFERTA','Evento y tipo de boleto'],['USUARIO (apoyo)','ID_USUARIO','Organizador; sin CRUD público']],[150,135,W-369])
para('Las entidades declaran nombres físicos en mayúsculas, tipos explícitos y @PrimaryGeneratedColumn(\'identity\'). El hash del usuario usa select:false. Las respuestas se construyen con listas explícitas de campos permitidos.')
heading('Scripts de entrega')
para('<b>01_esquema.sql:</b> seis tablas requeridas para la API. <b>02_verificar_esquema.sql:</b> consulta de metadatos para comparar con la base existente. <b>03_datos_demo.sql:</b> datos ficticios para un esquema vacío. <b>04_resto_unidad_i.sql:</b> complemento de compra, boleto y registro de boleto.')
para('Los scripts no contienen DROP. La creación y carga deben ejecutarse solo en un esquema vacío de prácticas. Se ejecutaron en la base EVENTHUB el 1 de diciembre de 2026. El archivo 05_datos_compra.sql completa los datos de las tres tablas restantes.',10,GOLD)
end()

start('03 / Contrato de los endpoints')
para('Los cinco recursos exponen GET de lista, GET por ID, POST, PUT y DELETE. Las listas se paginan a 50 filas; PUT requiere el objeto completo. Los IDs se validan como enteros positivos y se rechazan propiedades ajenas al contrato.')
table([['Recurso','GET / POST','GET / PUT / DELETE'],['Categorías','/api/categorias','/api/categorias/{id}'],['Sedes','/api/sedes','/api/sedes/{id}'],['Tipos de boleto','/api/tipos-boleto','/api/tipos-boleto/{id}'],['Eventos','/api/eventos','/api/eventos/{id}'],['Ofertas','/api/ofertas','/api/ofertas/{id}']],[100,180,W-364])
table([['Código','Significado'],['200 / 201 / 204','Consulta o actualización / creación / eliminación sin cuerpo'],['400 / 404','Datos inválidos / registro o reporte inexistente'],['409','Conflicto de unicidad o de claves foráneas en Oracle'],['503','Oracle o su configuración no están disponibles']],[120,W-204])
heading('Verificación de conexión')
para('<b>GET /api/salud</b> inicializa el DataSource y cuenta registros de CATEGORIA. Solo una respuesta 200 con datos del esquema acredita la consulta; un 503 indica que la conexión no se pudo establecer. El estado del túnel VPN se debe documentar por separado.')
end()

start('04 / Servicios con INNER JOIN y DTO')
table([['Reporte GET /api/reportes/...','Combinación y respuesta'],['eventos-detalle','EVENTO + CATEGORIA + SEDE + USUARIO: evento, categoría, sede y organizador.'],['ofertas-detalle','OFERTA_BOLETO + EVENTO + TIPO_BOLETO: evento, tipo, precio y cupo.'],['eventos-categorias','CATEGORIA + EVENTO: cantidad de eventos por categoría.'],['aforo-sedes','SEDE + EVENTO: capacidad, cantidad de eventos y suma del aforo programado.'],['ofertas-categorias','CATEGORIA + EVENTO + OFERTA_BOLETO: cantidad de ofertas y precio promedio.']],[180,W-264])
heading('Separación de responsabilidades')
para('Los handlers resuelven las rutas y los códigos HTTP. CrudService valida la entrada y utiliza repositorios TypeORM. ReportsService concentra las cinco consultas SQL estáticas con INNER JOIN; no interpola parámetros del cliente. Los mappers seleccionan solo los campos autorizados para la respuesta.')
para('INNER JOIN excluye los catálogos sin registros relacionados. El aforo programado es una suma de eventos, no una medición de ocupación simultánea. El precio promedio se calcula sobre las ofertas, no sobre ventas realizadas.')
heading('Pruebas de los servicios')
para('Cada reporte cuenta con un caso de éxito que verifica la consulta invocada y los campos del DTO, un caso de error que comprueba la respuesta controlada ante un fallo de Oracle y un conjunto vacío. Se utiliza un doble de query: comprueba el comportamiento del service sin conectarse a una base.')
end()

checks=json.loads((LOCAL/'verificacion.json').read_text(encoding='utf-8'))
start('05 / Resultados de verificación local')
table([['Comprobación','Resultado','Alcance'],['npm test','34 pruebas aprobadas','Tres archivos: reports, crud y metadatos Oracle.'],['npm run typecheck','Código de salida 0','Revisión de tipos TypeScript.'],['npm run build','Código de salida 0','Compilación de producción y registro de rutas.']],[145,120,W-349])
for check in checks:
 para(f'<b>{escape(check["command"])}</b><br/>Inicio UTC: {escape(check["startedAt"])}<br/>Salida: {check["exitCode"]}',9,MUTED,12)
heading('Qué se verificó')
para('Éxito, error y ausencia de coincidencias de los cinco reportes; operaciones CRUD con repositorios dobles; paginación; DTO sin propiedades internas; rechazo de IDs inválidos y campos extra; códigos 404 y 409; ocultación de errores internos. Los metadatos TypeORM se construyeron sin red para validar las entidades y generar un INSERT con identity.')
heading('Límite de estos resultados')
para('Las pruebas unitarias usan dobles del acceso a datos. La conectividad y la ejecución SQL se comprobaron por separado con 31 peticiones reales a Oracle y seis casos HTTP de validación. Los registros conservan sus fechas UTC.',10.5,GOLD)
end()


start('06 / Resultado de la integración Oracle')
para('La base utilizada fue <b>EVENTHUB</b>, en Mexico Central (Queretaro), con Oracle Autonomous Database y mTLS obligatorio. La API se ejecutó en http://127.0.0.1:3002. El alias de conexión fue eventhub_high; la wallet y las credenciales permanecen fuera de los archivos entregables.')
heading('Tablas y datos iniciales')
table([['Tabla','Registros de demostración']]+[[k,str(v)] for k,v in schema['tablas'].items()],[260,W-344])
para('La carga terminó a las '+escape(schema['fecha'])+' (UTC). El organizador de demostración tiene ID '+str(schema['id_organizador'])+'. Los IDs son identity y pueden presentar saltos por intentos o transacciones revertidas.',9.5,MUTED)
para('Para la carga se deshabilitó el DML paralelo en esa sesión; el script incluye ALTER SESSION DISABLE PARALLEL DML. Las nueve tablas se conservaron y no fue necesario eliminarlas.',9.5,MUTED)
end()

start('07 / Matriz de verificación HTTP')
table([['Recurso','POST','GET lista','GET ID','PUT','DELETE']]+[[r,'201','200','200','200','204'] for r in ['categorias','sedes','tipos-boleto','eventos','ofertas']],[115,65,80,65,65,W-474])
para('Las 25 operaciones anteriores fueron ejecutadas por scripts/capture.mjs. El script generó nombres temporales únicos y eliminó solo los registros que creó, respetando las claves foráneas. Los datos iniciales permanecen en la base.')
heading('Cinco consultas del service')
for r in records:
 if '/reportes/' in r['url']:para(escape(r['url'])+' - HTTP '+str(r['status']),9.5,MUTED,7)
heading('Validación de errores en el servidor real')
errors=json.loads((VALID/'peticiones.json').read_text(encoding='utf-8'))
assert len(errors)==6
table([['Caso','Código esperado y obtenido']]+[[r['capture'].replace('.png',''),str(r['status'])] for r in errors],[280,W-364])
end()

figure(ENV/'vpn-activa.png','08 / VPN de la asignatura activa','Captura original de WireGuard: el túnel oci-bdnube aparece Activo. La conexión a Oracle se verificó con el túnel habilitado. No se incluyen claves privadas.')
figure(ENV/'oracle-disponible.png','09 / EventHub en Oracle Cloud','Captura original de la consola de Oracle Cloud: EventHub aparece Available y Always Free; el nombre de base es EVENTHUB.')
figure(VALID/'pruebas.png','10 / Pruebas automatizadas','Visor del registro real de npm test: 34 pruebas aprobadas en tres archivos. Las pruebas unitarias usan dobles de acceso a datos; la integración Oracle se documenta por separado.')
figure(VALID/'tipos.png','11 / Revisión de tipos TypeScript','Visor del registro real de npm run typecheck: salida 0. El registro fuente se incluye junto con las evidencias.')
figure(VALID/'compilacion.png','12 / Compilación de producción','Visor del registro real de npm run build: salida 0 y rutas API generadas. No se muestran secretos de .env.local.')

start('13 / Ejecución y entrega')
heading('Abrir el proyecto')
para('En la computadora configurada, activar la VPN y ejecutar npm.cmd run dev dentro de eventhub-u3. Abrir la URL que indique Next.js y ejecutar /api/salud. La ejecución de evidencia documentada utilizó el puerto 3002. En otra computadora, instalar las dependencias con npm.cmd ci y completar .env.local con la wallet y las credenciales propias.')
heading('Repositorio Git y configuración')
para('El proyecto incluye README, .env.example, SQL, mappers, pruebas y scripts reproducibles. Repositorio de entrega: <link href="https://github.com/anyelinmartinezvillanueva-creator/eventhub-unidad-3">github.com/anyelinmartinezvillanueva-creator/eventhub-unidad-3</link>. El PDF, el Word y las capturas se entregan por separado y permanecen en la computadora. También se entrega un Git bundle para restaurar el historial localmente.')
heading('Calidad de las capturas')
para('Se incluyen 31 capturas de integración de 3200 píxeles de ancho, seis capturas de validación, tres de registros y dos del entorno. Los PNG conservan sus píxeles originales. El PDF encuadra la consola de las peticiones para facilitar la lectura, sin remuestrear la imagen incrustada. Los ZIP usan almacenamiento sin compresión adicional; PNG y la codificación interna de imágenes PDF conservan los datos sin pérdida.')
heading('Demostración en clase')
para('Mostrar VPN y /api/salud; ejecutar los cinco CRUD; abrir los cinco reportes y explicar sus INNER JOIN; localizar los mappers; ejecutar npm test. Presentar el SQL, el repositorio y este informe con sus registros de ejecución.')
end()

start('14 / Referencias y reproducción')
heading('Fuentes del proyecto')
para('Modelo relacional EventHub del Equipo 5 (archivo drawio más reciente); Actividad Integradora de Unidad I (tablas Oracle); EventHub, Reporte de Unidad II (contexto del control de acceso QR); Evaluación Unidad III (criterios y rúbrica).')
para('Se adoptaron los límites del drawio más reciente: EVENTO.ESTADO y BOLETO.ESTADO tienen longitud 12; REGISTRO_BOLETO.ETAPA tiene longitud 15. Los datos de demostración son ficticios; los hashes marcadores no habilitan acceso de usuarios finales.')
heading('Documentación técnica')
para('<b>Next.js:</b> <link href="https://nextjs.org/docs/app/getting-started/route-handlers">Route Handlers</link><br/><b>TypeORM:</b> <link href="https://typeorm.io/docs/drivers/oracle/">Oracle driver</link><br/><b>node-oracledb:</b> <link href="https://node-oracledb.readthedocs.io/en/latest/user_guide/connection_handling.html">Connection Handling</link><br/><b>Oracle:</b> <link href="https://docs.oracle.com/en/error-help/db/ora-12839/">ORA-12839</link>',10,MUTED)
heading('Registros para contrastar las capturas')
para('evidencias/oracle/peticiones.json: 31 solicitudes con método, ruta, cuerpo, estado, respuesta y fecha UTC.<br/>evidencias/oracle/esquema.json: base de destino y conteos iniciales.<br/>evidencias/validacion/peticiones.json: seis casos de validación.<br/>evidencias/local/verificacion.json y archivos TXT: comandos, fechas, códigos de salida y registros de las tres comprobaciones.<br/>Las evidencias permanecen en la carpeta local evidencias/ y se entregan por separado del repositorio.')
heading('Repetir la captura')
para('Con la API conectada, definir BASE_URL con su URL e ID_ORGANIZADOR con un organizador existente. Ejecutar npm.cmd run evidence y después node scripts/capture-validation.mjs. No volver a ejecutar el SQL de creación sobre tablas existentes.')
end()

def api_figure(item):
 global y
 file=ORACLE/item['capture']
 img=ImageReader(str(file));iw,ih=img.getSize()
 # PDF clipping only: the original image is embedded at full pixel resolution.
 left,top,right,bottom=880,994,2938,ih-182
 cw,ch=right-left,bottom-top
 start('Evidencia / '+item['method']+' '+item['url'],ch<cw*.90)
 para('HTTP '+str(item['status'])+' | UTC '+escape(item['timestamp'])+' | '+escape(item['capture']),9.5,MUTED,10)
 maxw=W-84;maxh=y-55;scale=min(maxw/cw,maxh/ch)
 x=(W-cw*scale)/2;bottom_y=y-ch*scale
 c.saveState();clip=c.beginPath();clip.rect(x,bottom_y,cw*scale,ch*scale);c.clipPath(clip,stroke=0,fill=0)
 c.drawImage(img,x-left*scale,bottom_y-(ih-bottom)*scale,width=iw*scale,height=ih*scale,mask='auto');c.restoreState()
 y=bottom_y;end()

for item in records:api_figure(item)
for item in errors:
 figure(VALID/item['capture'],'Validación / HTTP '+str(item['status']),item['method']+' '+item['url']+' | UTC '+item['timestamp']+'. Respuesta real controlada por la API.')
c.save()
print(OUT)
