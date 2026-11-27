import { useState } from 'react';
import { companyService } from '../../../services/companyService';
import { recruitmentService } from '../../../services/recruitmentService';
import { PageHeader, EmptyState, Toast, ConfirmDialog } from '../../../components/common/UI';
import { DriveStatusBadge } from '../../../components/common/StatusBadge';
import type { Company } from '../../../types';

export default function OfficerCompanies() {
  const [, setVersion] = useState(0);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Company | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [description, setDescription] = useState('');

  const allCompanies = companyService.getAllCompanies();
  const visibleCompanies = allCompanies.filter(c => (showArchived ? c.archived : !c.archived));
  const allDrives = recruitmentService.getAllDrives();
  const selectedCompany = allCompanies.find(c => c.id === selectedId) ?? null;

  const openCreate = () => {
    setEditing(null);
    setName(''); setIndustry(''); setLocation(''); setWebsite(''); setContactEmail(''); setDescription('');
    setFormOpen(true);
  };

  const openEdit = (c: Company) => {
    setEditing(c);
    setName(c.name);
    setIndustry(c.industry);
    setLocation(c.location);
    setWebsite(c.website ?? '');
    setContactEmail(c.contactEmail ?? '');
    setDescription(c.description);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !industry.trim() || !location.trim()) {
      setToast({ msg: 'Company name, industry, and location are required.', type: 'error' });
      return;
    }
    if (editing) {
      companyService.updateCompany(editing.id, { name, industry, location, website, contactEmail, description });
      setToast({ msg: `Updated ${name}.`, type: 'success' });
    } else {
      const created = companyService.createCompany({ name, industry, location, website, contactEmail, description });
      setSelectedId(created.id);
      setToast({ msg: `Added company ${name}.`, type: 'success' });
    }
    setFormOpen(false);
    setVersion(v => v + 1);
  };

  const handleArchive = () => {
    if (!archiveTarget) return;
    companyService.archiveCompany(archiveTarget.id);
    if (selectedId === archiveTarget.id) setSelectedId(null);
    setArchiveTarget(null);
    setVersion(v => v + 1);
    setToast({ msg: 'Company archived.', type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Companies"
        title="Recruiting Companies"
        description="Maintain recruiting company profiles and view their placement drives. Companies do not log in to CareerBridge."
        action={
          <div className="flex gap-2">
            <button
              onClick={() => setShowArchived(s => !s)}
              className="px-3.5 py-2 border border-[#D4D4D8] bg-white font-mono text-[10px] font-bold uppercase rounded hover:border-[#111]"
            >
              {showArchived ? 'Show Active' : 'Show Archived'}
            </button>
            <button
              onClick={openCreate}
              className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
            >
              + Add Company
            </button>
          </div>
        }
      />

      {/* Form Modal / Panel */}
      {formOpen && (
        <form onSubmit={handleSave} className="mb-6 bg-white border border-[#111] rounded p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#111]">
              {editing ? `Edit Company — ${editing.name}` : 'Add Illustrative Company Profile'}
            </div>
            <button type="button" onClick={() => setFormOpen(false)} className="text-xs text-[#52525B]">Cancel ✕</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Company Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Industry *</label>
              <input value={industry} onChange={e => setIndustry(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Location *</label>
              <input value={location} onChange={e => setLocation(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Website</label>
              <input value={website} onChange={e => setWebsite(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Contact Email</label>
              <input value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="submit" className="px-5 py-2 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded">
              {editing ? 'Save Changes' : 'Create Company'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Companies list */}
        <div className="lg:col-span-2 space-y-3">
          {visibleCompanies.length === 0 ? (
            <EmptyState message={showArchived ? 'No archived companies' : 'No active companies'} />
          ) : (
            visibleCompanies.map(c => {
              const companyDrives = allDrives.filter(d => d.companyId === c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`p-5 bg-white border rounded cursor-pointer transition-colors ${
                    selectedId === c.id ? 'border-[#111]' : 'border-[#E4E4E7] hover:border-[#111]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-[9px] text-[#52525B] uppercase">{c.industry} · {c.location}</div>
                      <h3 className="text-base font-bold text-[#111] mt-0.5">{c.name}</h3>
                      <p className="text-xs text-[#52525B] mt-1 line-clamp-2">{c.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => openEdit(c)}
                        className="px-2.5 py-1 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111]"
                      >
                        Edit
                      </button>
                      {!c.archived && (
                        <button
                          onClick={() => setArchiveTarget(c)}
                          className="px-2.5 py-1 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-red-500 hover:text-red-700"
                        >
                          Archive
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#E4E4E7] flex gap-4 font-mono text-[9px] text-[#52525B]">
                    <span>Drives: <strong className="text-[#111]">{companyDrives.length}</strong></span>
                    {c.website && <span>Web: {c.website}</span>}
                    {c.contactEmail && <span>Contact: {c.contactEmail}</span>}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Company Drives */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6 h-fit">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
            Company Recruitment History
          </div>
          {!selectedCompany ? (
            <div className="text-xs text-[#52525B]">Select a company from the list to view its drives.</div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="text-sm font-bold text-[#111]">{selectedCompany.name}</div>
                <div className="font-mono text-[9px] text-[#52525B]">{selectedCompany.location}</div>
              </div>
              <div className="space-y-2.5">
                {allDrives.filter(d => d.companyId === selectedCompany.id).length === 0 ? (
                  <div className="text-xs text-[#52525B]">No drives recorded for this company yet.</div>
                ) : (
                  allDrives
                    .filter(d => d.companyId === selectedCompany.id)
                    .map(d => (
                      <div key={d.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex justify-between items-center">
                        <div>
                          <div className="text-xs font-bold text-[#111]">{d.jobTitle}</div>
                          <div className="font-mono text-[9px] text-[#52525B]">
                            {d.ctc ?? 'CTC N/A'} · Min CGPA {d.minimumCgpa.toFixed(2)}
                          </div>
                        </div>
                        <DriveStatusBadge status={d.status} />
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!archiveTarget}
        title="Archive Company"
        message={`Archive ${archiveTarget?.name}? Existing drive history will remain preserved.`}
        confirmLabel="Archive"
        onConfirm={handleArchive}
        onCancel={() => setArchiveTarget(null)}
      />

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
