import { mockState } from '../data/mockData';
import type { Application } from '../types';

export const offerService = {
  getAllOffers(): Application[] {
    return mockState.applications.filter(a => !!a.offerDetails);
  },

  getOffersForStudent(studentId: string): Application[] {
    return mockState.applications.filter(a => a.studentId === studentId && !!a.offerDetails);
  },

  extendOffer(
    applicationId: string,
    offerDetails: { package: string; role: string; offerDate: string }
  ): Application | { error: string } {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app) return { error: 'Application not found.' };

    const now = new Date().toISOString();
    app.status = 'OFFERED';
    app.offerDetails = {
      package: offerDetails.package,
      role: offerDetails.role,
      offerDate: offerDetails.offerDate,
      offerStatus: 'EXTENDED',
    };
    app.statusHistory.push({
      status: 'OFFERED',
      timestamp: now,
      note: `Offer recorded from company: ${offerDetails.role} (${offerDetails.package}).`,
    });
    app.updatedAt = now;
    return app;
  },
};
