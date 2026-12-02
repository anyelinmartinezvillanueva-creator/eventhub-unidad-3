# EventHub - Proyecto Unidad III

API de gestión de eventos con **Next.js App Router, TypeORM y node-oracledb**, conectada a Oracle Autonomous Database mediante VPN y wallet mTLS.

**Equipo 5:** Anyelin Martínez Villanueva, Juan Antonio Nuñez Ortiz y Diego Pérez Mendoza.  
**Asignatura:** Bases de Datos en la Nube, LITIID001.  
**Docente:** Brandon Efren Venegas Olvera.

## Contenido solicitado para la evaluación

| Requisito | Dónde se encuentra |
| --- | --- |
| Conexión Oracle con VPN y wallet | `src/data-source.ts` y `GET /api/salud` |
| Cinco tablas con CRUD completos | `src/app/api/` y `src/services/crud.service.ts` |
| Cinco consultas INNER JOIN en services | `src/services/reports.service.ts` |
| Mapper de entidad a respuesta | `src/mappers/resource.mapper.ts` y DTO de reportes |
| Pruebas automatizadas | `src/__tests__/`, 34 pruebas |
| Script SQL completo | `sql/EventHub_Completo.sql`, nueve tablas y datos ficticios |
| Variables sin credenciales reales | `.env.example` |

El PDF de evidencias y las capturas se entregan por separado. Esta versión del repositorio contiene el proyecto y su documentación técnica, sin PDF, Word ni capturas.

## Estructura del proyecto

```text
src/
  app/              Página de pruebas y endpoints de la API
  entities/         Entidades TypeORM de Oracle
  services/         Operaciones CRUD y consultas INNER JOIN
  mappers/          Conversión de entidades a respuestas DTO
  lib/              Validación y manejo de errores HTTP
  __tests__/        Pruebas automatizadas
  data-source.ts    Conexión Oracle con wallet mTLS
sql/                Script completo y archivos SQL auxiliares
scripts/            Utilidades locales de carga y verificación
.env.example        Variables de conexión de ejemplo
```

## Instalación

Requiere Node.js 22.12 o posterior. El proyecto se verificó con Node.js 24.

```powershell
git clone https://github.com/anyelinmartinezvillanueva-creator/eventhub-unidad-3.git
cd eventhub-unidad-3
npm.cmd ci
Copy-Item .env.example .env.local
```

1. Activar la VPN de la asignatura.
2. Descomprimir la wallet de EVENTHUB en una carpeta **fuera del repositorio**. Debe contener `tnsnames.ora` y `ewallet.pem`.
3. Completar `.env.local` en la computadora:

```dotenv
DB_USER=TU_USUARIO
DB_PASSWORD=TU_PASSWORD
DB_CONNECT_STRING=eventhub_high
TNS_ADMIN=C:/Oracle/Wallet_EventHub
DB_WALLET_PASSWORD=TU_PASSWORD_DE_WALLET
PORT=3000
```

`DB_PASSWORD` es la contraseña del usuario Oracle; `DB_WALLET_PASSWORD` es la elegida al descargar la wallet. El driver utiliza modo thin y no requiere Oracle Instant Client.

4. En una base **nueva y vacía**, ejecutar `sql/EventHub_Completo.sql` como script en SQL Developer o SQL Worksheet. No ejecutar nuevamente la creación sobre la base del equipo, que ya contiene sus tablas.
5. Iniciar el proyecto:

```powershell
npm.cmd run dev -- --port 3000
```

Abrir `http://localhost:3000`. Ejecutar `GET /api/salud` en la consola web: HTTP 200 con `estado: conectado` confirma una consulta real a Oracle. El DataSource utiliza `synchronize: false`.

## Base de datos

El modelo incluye **CATEGORIA, SEDE, TIPO_BOLETO, USUARIO, EVENTO, OFERTA_BOLETO, COMPRA, BOLETO y REGISTRO_BOLETO**. Las claves primarias son identity y las relaciones se protegen mediante claves foráneas.

Los cinco recursos públicos son categorías, sedes, tipos de boleto, eventos y ofertas. USUARIO sirve como organizador del evento. Los datos del SQL son ficticios; los hashes marcadores no permiten iniciar sesión.

## Cinco recursos con CRUD completo

Cada recurso dispone de **GET de lista, GET por ID, POST, PUT y DELETE**: 25 operaciones.

| Recurso | GET de lista y POST | GET por ID, PUT y DELETE |
| --- | --- | --- |
| Categorías | `/api/categorias` | `/api/categorias/{id}` |
| Sedes | `/api/sedes` | `/api/sedes/{id}` |
| Tipos de boleto | `/api/tipos-boleto` | `/api/tipos-boleto/{id}` |
| Eventos | `/api/eventos` | `/api/eventos/{id}` |
| Ofertas | `/api/ofertas` | `/api/ofertas/{id}` |

Las listas usan páginas de 50 registros (`?page=1`). PUT requiere el objeto completo. Los IDs deben ser enteros positivos y no se admiten propiedades ajenas al contrato.

### Cuerpos de ejemplo para POST y PUT

```json
{"nombre":"Musical"}
```

Categoría: el objeto anterior. Tipo de boleto: `{"nombre":"General"}`.

Sede:

```json
{"nombre":"Foro EventHub","direccion":"Querétaro, México","capacidad":1200}
```

Evento:

```json
{
  "id_organizador": 1,
  "id_sede": 1,
  "id_categoria": 1,
  "nombre": "Festival EventHub",
  "fecha_inicio": "2026-12-12T18:00:00Z",
  "fecha_fin": "2026-12-12T23:00:00Z",
  "aforo": 1000,
  "comision_pct": 5,
  "estado": "PUBLICADO"
}
```

Oferta:

```json
{
  "id_evento": 1,
  "id_tipo_boleto": 1,
  "precio": 350,
  "beneficios": "Acceso general",
  "cupo": 800
}
```

Los IDs de ejemplo deben sustituirse por los existentes o devueltos por POST. El organizador debe existir en USUARIO. Crear primero los catálogos, después el evento y finalmente la oferta; para eliminar, respetar el orden inverso de las relaciones.

## Cinco consultas INNER JOIN en services

| Endpoint GET | Tablas relacionadas | Respuesta |
| --- | --- | --- |
| `/api/reportes/eventos-detalle` | EVENTO, CATEGORIA, SEDE, USUARIO | Evento, categoría, sede y organizador |
| `/api/reportes/ofertas-detalle` | OFERTA_BOLETO, EVENTO, TIPO_BOLETO | Evento, tipo, precio y cupo |
| `/api/reportes/eventos-categorias` | CATEGORIA, EVENTO | Cantidad de eventos por categoría |
| `/api/reportes/aforo-sedes` | SEDE, EVENTO | Capacidad, eventos y aforo programado |
| `/api/reportes/ofertas-categorias` | CATEGORIA, EVENTO, OFERTA_BOLETO | Cantidad de ofertas y precio promedio |

Las consultas están concentradas en `ReportsService`. INNER JOIN excluye registros sin coincidencias. El aforo programado es una suma de eventos y el precio promedio se calcula sobre ofertas, no sobre ventas.

## Mapper y errores

Los mappers seleccionan explícitamente los campos públicos y convierten fechas a ISO. El hash de USUARIO utiliza `select: false` y no aparece en los DTO de respuesta.

| HTTP | Significado |
| --- | --- |
| 200 / 201 / 204 | Consulta o actualización / creación / eliminación |
| 400 | JSON, ID o datos inválidos |
| 404 | Registro o reporte inexistente |
| 409 | Conflicto de unicidad o de claves foráneas |
| 503 | Oracle o la consulta no están disponibles |

Las respuestas no exponen contraseñas, rutas de wallet ni mensajes internos del driver.

## Pruebas y compilación

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd start -- --port 3000
```

**34 pruebas:** 15 de reportes, 18 de CRUD y una de metadatos Oracle. Cada reporte contempla éxito, error de consulta y resultado vacío. Las pruebas unitarias usan dobles de acceso a datos; no requieren VPN y no sustituyen las pruebas de integración.

La integración se verificó por separado con 31 peticiones exitosas (conexión, 25 operaciones CRUD y cinco reportes) y seis casos de validación HTTP. El informe de evidencias se entrega fuera del repositorio.

## Presentación y configuración privada

En clase se debe mostrar la VPN activa, ejecutar `/api/salud`, demostrar los cinco CRUD, abrir los cinco INNER JOIN, explicar los mappers y ejecutar las pruebas.

No subir `.env.local`, la wallet, certificados, `node_modules/`, `.next/` ni los documentos de evidencias. Las utilidades de `scripts/` pueden generar archivos locales; esas salidas permanecen excluidas de Git.
