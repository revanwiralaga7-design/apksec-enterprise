import { Injectable } from '@nestjs/common';

@Injectable()
export class ProjectsService {
  private projects = [
    { id: 'proj_001', name: 'BankSecure Mobile', slug: 'banksecure-mobile', apks: 142 },
    { id: 'proj_002', name: 'PayApp', slug: 'payapp', apks: 87 },
  ];

  findAll() {
    return this.projects;
  }

  create(data: any) {
    const project = { id: 'proj_' + Date.now(), ...data };
    this.projects.push(project);
    return project;
  }
}
