import type { DataSource, EntityTarget, ObjectLiteral } from 'typeorm';
import { resources, type Resource } from '../lib/resources';
import { ApiError } from '../lib/errors';
import { toDto } from '../mappers/resource.mapper';
export class CrudService {
  constructor(private db: DataSource, private resource: Resource) {}
  private get repo() { return this.db.getRepository(resources[this.resource].entity as EntityTarget<ObjectLiteral>); }
  async list(page=1) {
    const [rows,total] = await this.repo.findAndCount({order:{[resources[this.resource].pk]:'ASC'},skip:(page-1)*50,take:50});
    return {data:rows.map(row=>toDto(this.resource,row)),page,pageSize:50,total};
  }
  async find(id:number) {
    const row=await this.repo.findOneBy({[resources[this.resource].pk]:id});
    if(!row) throw new ApiError(404,'Registro no encontrado');
    return toDto(this.resource,row);
  }
  private parse(body: unknown) {
    const result=resources[this.resource].schema.safeParse(body);
    if(!result.success) throw new ApiError(400,result.error.issues.map(x=>`${x.path.join('.')}: ${x.message}`).join('; '));
    return result.data;
  }
  async create(body:unknown) {
    const row=await this.repo.save(this.repo.create(this.parse(body)));
    return toDto(this.resource,row);
  }
  async update(id:number,body:unknown) {
    const values=this.parse(body);
    const row=await this.repo.preload({[resources[this.resource].pk]:id,...values});
    if(!row) throw new ApiError(404,'Registro no encontrado');
    return toDto(this.resource,await this.repo.save(row));
  }
  async remove(id:number) {
    const result=await this.repo.delete({[resources[this.resource].pk]:id});
    if(!result.affected) throw new ApiError(404,'Registro no encontrado');
  }
}
