import { mockState } from '../data/mockData';
import type { Company } from '../types';

export const companyService = {
  getCompanies(): Company[] {
    return mockState.companies.filter(c => !c.archived);
  },

  getAllCompanies(): Company[] {
    return mockState.companies;
  },

  getCompanyById(id: string): Company | null {
    return mockState.companies.find(c => c.id === id) ?? null;
  },

  createCompany(data: Omit<Company, 'id' | 'createdAt' | 'archived'>): Company {
    const company: Company = {
      ...data,
      id: `comp-${Date.now()}`,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    mockState.companies.push(company);
    return company;
  },

  updateCompany(id: string, updates: Partial<Omit<Company, 'id' | 'createdAt'>>): Company | null {
    const idx = mockState.companies.findIndex(c => c.id === id);
    if (idx === -1) return null;
    mockState.companies[idx] = { ...mockState.companies[idx], ...updates };
    return mockState.companies[idx];
  },

  archiveCompany(id: string): boolean {
    const c = mockState.companies.find(c => c.id === id);
    if (!c) return false;
    c.archived = true;
    return true;
  },
};
