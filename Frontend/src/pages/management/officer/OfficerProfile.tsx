import { useAuth } from '../../../hooks/useAuth';
import { mockState } from '../../../data/mockData';
import { PageHeader } from '../../../components/common/UI';

export default function OfficerProfile() {
  const { user } = useAuth();
  if (!user) return null;

  const officer = mockState.officers.find(o => o.userId === user.id) ?? mockState.officers[0];

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Account"
        title="Placement Officer Account"
        description="Operational account details and scope boundaries."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E4E4E7] rounded p-6 space-y-3 text-xs">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-2">
            Officer Credentials
          </div>
          {[
            ['Name', officer.name],
            ['Email', officer.email],
            ['Employee ID', officer.employeeId],
            ['Designation', officer.designation],
            ['Portal', 'Management Portal'],
            ['Role', 'PLACEMENT_OFFICER'],
          ].map(([k, v]) => (
            <div key={k} className="pb-2.5 border-b border-[#E4E4E7] last:border-b-0 flex justify-between">
              <span className="font-mono text-[10px] text-[#52525B] uppercase">{k}</span>
              <span className="font-semibold text-[#111]">{v}</span>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded p-6 space-y-3">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Operational Scope & Provisioning Note
          </div>
          <p className="text-xs text-[#52525B] leading-relaxed">
            The Placement Officer manages institution-wide recruitment operations: company profiles, placement drives, applicant review, recruitment rounds, results/offers, analytics, and announcements.
          </p>
          <p className="text-xs text-[#52525B] leading-relaxed">
            System administration (institution setup, department creation, HOD/Officer account provisioning, and role assignment) is handled outside the three application roles through secure institutional/backend provisioning and database seed/migration processes.
          </p>
        </div>
      </div>
    </div>
  );
}
