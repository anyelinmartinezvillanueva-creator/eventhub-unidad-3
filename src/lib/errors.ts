export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) return Response.json({error: error.message}, {status: error.status});
  const code = (error as {driverError?: {errorNum?: number}})?.driverError?.errorNum;
  if ([1,2291,2292].includes(code ?? 0)) return Response.json({error:'Conflicto de unicidad o relación entre registros'}, {status:409});
  if ([1400,12899,2290].includes(code ?? 0)) return Response.json({error:'Los datos incumplen las restricciones de la tabla'}, {status:400});
  // No publicar credenciales, rutas de wallet ni mensajes internos del driver.
  return Response.json({error:'Oracle no está disponible. Revisa VPN, wallet y configuración del servidor.'}, {status:503});
}
export function positiveId(text: string): number {
  if (!/^[1-9]\d*$/.test(text) || !Number.isSafeInteger(Number(text))) throw new ApiError(400,'ID inválido');
  return Number(text);
}
