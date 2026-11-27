import { mockState } from '../data/mockData';
import type { Department } from '../types';

export const departmentService = {
  getDepartments(): Department[] {
    return mockState.departments;
  },

  getDepartmentById(id: string): Department | null {
    return mockState.departments.find(d => d.id === id) ?? null;
  },

  getDepartmentByHodId(hodId: string): Department | null {
    return mockState.departments.find(d => d.hodId === hodId) ?? null;
  },

  getDepartmentByCode(code: string): Department | null {
    return mockState.departments.find(d => d.code === code) ?? null;
  },
};
