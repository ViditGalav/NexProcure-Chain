import React, { useEffect, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  hasApprovalDeployment,
  getInternalContractRole,
  getAllInternalContracts,
  createInternalContractOnChain,
  approveInternalContractOnChain,
  rejectInternalContractOnChain,
  submitModificationRequestOnChain,
  reviewModificationRequestOnChain,
  getModificationRequest,
  hasModificationRequest,
  hasUserApprovedContract,
  getAuditLogsForContract,
  getFraudFlagForContract,
  type InternalContractView,
  type InternalContractRole,
  type ModificationRequestView,
  type AuditLogView,
  type FraudFlagView,
} from '../services/blockchain';
import { ethers } from 'ethers';
import { FileText, Check, X, Edit3, Shield, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { truncateAddress } from '../utils/formatters';

const InternalContracts: React.FC = () => {
  const { signer, address } = useWallet();
  const [role, setRole] = useState<InternalContractRole>('NONE');
  const [contracts, setContracts] = useState<InternalContractView[]>([]);
  const [loading, setLoading] = useState(false);
  const [actioning, setActioning] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [modOpen, setModOpen] = useState<number | null>(null);
  const [rejectOpen, setRejectOpen] = useState<number | null>(null);
  const [auditOpen, setAuditOpen] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [modReq, setModReq] = useState<ModificationRequestView | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogView[]>([]);
  const [fraudFlag, setFraudFlag] = useState<FraudFlagView | null>(null);

  const deployed = hasApprovalDeployment();

  const createForm = {
    title: '',
    description: '',
    supplierName: '',
    value: '',
    fileHash: '',
    startDate: '',
    deliveryDate: '',
  };
  const [form, setForm] = useState(createForm);
  const modForm = {
    newTitle: '',
    newDescription: '',
    newValue: '',
    newDeliveryDate: '',
    newFileHash: '',
  };
  const [modFormState, setModFormState] = useState(modForm);

  async function loadRole() {
    if (!address) return;
    const r = await getInternalContractRole(address);
    setRole(r);
  }

  async function loadContracts() {
    setLoading(true);
    try {
      const list = await getAllInternalContracts();
      setContracts(list);
    } catch {
      toast.error('Failed to load internal contracts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRole();
  }, [address]);

  useEffect(() => {
    if (deployed) void loadContracts();
    else setContracts([]);
  }, [deployed]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signer || role !== 'PROCUREMENT') return;
    const start = Math.floor(new Date(form.startDate || Date.now()).getTime() / 1000);
    const delivery = Math.floor(new Date(form.deliveryDate).getTime() / 1000);
    const valueWei = ethers.parseEther(form.value || '0');
    if (!form.title || !form.description || !form.supplierName || !form.fileHash || !form.deliveryDate) {
      toast.error('Fill all required fields');
      return;
    }
    setActioning(-1);
    try {
      await createInternalContractOnChain(
        signer,
        form.title,
        form.description,
        form.supplierName,
        valueWei,
        form.fileHash,
        start,
        delivery
      );
      setForm(createForm);
      setCreateOpen(false);
      await loadContracts();
    } finally {
      setActioning(null);
    }
  };

  const handleApprove = async (id: number) => {
    if (!signer) return;
    setActioning(id);
    try {
      await approveInternalContractOnChain(signer, id);
      await loadContracts();
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!signer || !rejectReason.trim()) {
      toast.error('Enter rejection reason');
      return;
    }
    setActioning(id);
    try {
      await rejectInternalContractOnChain(signer, id, rejectReason);
      setRejectOpen(null);
      setRejectReason('');
      await loadContracts();
    } finally {
      setActioning(null);
    }
  };

  const handleSubmitModification = async (id: number) => {
    if (!signer || role !== 'PROCUREMENT') return;
    const c = contracts.find(x => x.id === id);
    if (!c) return;
    const newValueWei = ethers.parseEther(modFormState.newValue || '0');
    const newDeliveryDate = Math.floor(new Date(modFormState.newDeliveryDate || c.deliveryDate).getTime() / 1000);
    setActioning(id);
    try {
      await submitModificationRequestOnChain(
        signer,
        id,
        modFormState.newTitle || c.title,
        modFormState.newDescription || c.description,
        newValueWei,
        newDeliveryDate,
        modFormState.newFileHash || c.fileHash
      );
      setModOpen(null);
      setModFormState(modForm);
      await loadContracts();
    } finally {
      setActioning(null);
    }
  };

  const handleReviewModification = async (id: number, approve: boolean) => {
    if (!signer) return;
    setActioning(id);
    try {
      await reviewModificationRequestOnChain(signer, id, approve);
      setModReq(null);
      await loadContracts();
    } finally {
      setActioning(null);
    }
  };

  const openModRequest = async (id: number) => {
    if (!signer) return;
    const req = await getModificationRequest(id, signer);
    setModReq(req);
  };

  const openAudit = async (id: number) => {
    if (!signer) return;
    const logs = await getAuditLogsForContract(id, signer);
    const flag = await getFraudFlagForContract(id, signer);
    setAuditLogs(logs);
    setFraudFlag(flag);
    setAuditOpen(id);
  };

  const formatTs = (ts: number) => (ts ? new Date(ts * 1000).toLocaleString() : '—');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Internal Contracts</h1>
          <p className="text-slate-500 text-sm">
            This workspace is where awards become enforceable agreements. Define scope and value, route them through
            multi-approver review, capture audit logs and detect risky modifications — all directly on-chain.
          </p>
        </div>
        <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm border border-slate-800">
          <p className="text-xs font-semibold text-slate-300 mb-1 tracking-wide uppercase">Flow</p>
          <ol className="space-y-1 text-xs">
            <li>1. Award tender to a supplier</li>
            <li>2. Draft internal contract (this page)</li>
            <li>3. Approvers sign off / reject</li>
            <li>4. Optional modification request &amp; fraud check</li>
            <li>5. Escrow order created for payment and delivery</li>
          </ol>
        </div>
      </div>

      {!deployed && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
          ProcurementApproval contract not deployed. Run the full deploy script to use internal contracts.
        </div>
      )}

      {deployed && address && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="text-slate-500">Your role:</span>
          <span
            className={`px-2 py-0.5 rounded font-medium ${
              role === 'PROCUREMENT'
                ? 'bg-blue-100 text-blue-800'
                : role === 'APPROVER'
                  ? 'bg-emerald-100 text-emerald-800'
                  : role === 'AUDITOR'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-slate-100 text-slate-600'
            }`}
          >
            {role}
          </span>
        </div>
      )}

      {deployed && role === 'PROCUREMENT' && (
        <div className="mb-6 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          {!createOpen ? (
            <button
              type="button"
              className="btn-primary flex items-center gap-2"
              onClick={() => setCreateOpen(true)}
            >
              <FileText className="w-4 h-4" /> Create Internal Contract
            </button>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">New contract</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  className="input"
                  placeholder="Title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                />
                <input
                  className="input"
                  placeholder="Supplier name"
                  value={form.supplierName}
                  onChange={e => setForm(f => ({ ...f, supplierName: e.target.value }))}
                />
                <textarea
                  className="input md:col-span-2"
                  placeholder="Description"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Value (in ETH wei or use decimal)"
                  value={form.value}
                  onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                />
                <input
                  className="input"
                  placeholder="File hash"
                  value={form.fileHash}
                  onChange={e => setForm(f => ({ ...f, fileHash: e.target.value }))}
                />
                <input
                  className="input"
                  type="datetime-local"
                  placeholder="Start date"
                  value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                />
                <input
                  className="input"
                  type="datetime-local"
                  placeholder="Delivery date"
                  value={form.deliveryDate}
                  onChange={e => setForm(f => ({ ...f, deliveryDate: e.target.value }))}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary" disabled={actioning === -1}>
                  {actioning === -1 ? 'Creating...' : 'Create'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => setCreateOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 p-4 border-b border-slate-100">All contracts</h2>
        {loading ? (
          <p className="p-4 text-slate-500">Loading...</p>
        ) : contracts.length === 0 ? (
          <p className="p-4 text-slate-500">No internal contracts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left border-b border-slate-200">
                  <th className="py-2 px-3">ID</th>
                  <th className="py-2 px-3">Title</th>
                  <th className="py-2 px-3">Supplier</th>
                  <th className="py-2 px-3">Value</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map(c => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="py-2 px-3">{c.id}</td>
                    <td className="py-2 px-3">{c.title}</td>
                    <td className="py-2 px-3">{c.supplierName}</td>
                    <td className="py-2 px-3">{c.value}</td>
                    <td className="py-2 px-3">
                      {c.isRejected ? (
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 text-xs">Rejected</span>
                      ) : c.isApproved ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs">Approved</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs">
                          Pending ({c.approvals})
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      {actioning === c.id ? (
                        <span className="text-xs text-slate-400">Processing...</span>
                      ) : (
                        <>
                          {role === 'PROCUREMENT' && !c.isApproved && !c.isRejected && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded mr-1"
                              onClick={() => setModOpen(c.id)}
                            >
                              <Edit3 className="w-3 h-3" /> Mod request
                            </button>
                          )}
                          {(role === 'APPROVER' || role === 'AUDITOR') && !c.isApproved && !c.isRejected && (
                            <>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded text-xs font-medium hover:bg-emerald-700 mr-1"
                                onClick={() => handleApprove(c.id)}
                              >
                                <Check className="w-3 h-3" /> Approve
                              </button>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white rounded text-xs font-medium hover:bg-red-700"
                                onClick={() => setRejectOpen(c.id)}
                              >
                                <X className="w-3 h-3" /> Reject
                              </button>
                            </>
                          )}
                          {(role === 'APPROVER' || role === 'AUDITOR') && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded ml-1"
                              onClick={() => openModRequest(c.id)}
                            >
                              View mod
                            </button>
                          )}
                          {role === 'AUDITOR' && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-purple-700 hover:bg-purple-50 rounded ml-1"
                              onClick={() => openAudit(c.id)}
                            >
                              <Shield className="w-3 h-3" /> Audit
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mod request form modal */}
      {modOpen !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Submit modification request</h3>
            {contracts.find(c => c.id === modOpen) && (
              <>
                <input
                  className="input mb-2 w-full"
                  placeholder="New title"
                  value={modFormState.newTitle}
                  onChange={e => setModFormState(f => ({ ...f, newTitle: e.target.value }))}
                />
                <textarea
                  className="input mb-2 w-full"
                  placeholder="New description"
                  value={modFormState.newDescription}
                  onChange={e => setModFormState(f => ({ ...f, newDescription: e.target.value }))}
                />
                <input
                  className="input mb-2 w-full"
                  type="number"
                  placeholder="New value"
                  value={modFormState.newValue}
                  onChange={e => setModFormState(f => ({ ...f, newValue: e.target.value }))}
                />
                <input
                  className="input mb-2 w-full"
                  type="datetime-local"
                  placeholder="New delivery date"
                  value={modFormState.newDeliveryDate}
                  onChange={e => setModFormState(f => ({ ...f, newDeliveryDate: e.target.value }))}
                />
                <input
                  className="input mb-4 w-full"
                  placeholder="New file hash"
                  value={modFormState.newFileHash}
                  onChange={e => setModFormState(f => ({ ...f, newFileHash: e.target.value }))}
                />
              </>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => modOpen !== null && handleSubmitModification(modOpen)}
                disabled={actioning === modOpen}
              >
                Submit
              </button>
              <button type="button" className="btn-secondary" onClick={() => setModOpen(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject reason modal */}
      {rejectOpen !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-2">Reject contract #{rejectOpen}</h3>
            <textarea
              className="input w-full mb-4"
              placeholder="Rejection reason"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-primary bg-red-600 hover:bg-red-700"
                onClick={() => handleReject(rejectOpen)}
                disabled={!rejectReason.trim() || actioning === rejectOpen}
              >
                Reject
              </button>
              <button type="button" className="btn-secondary" onClick={() => { setRejectOpen(null); setRejectReason(''); }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modification request detail (for approver to review) */}
      {modReq !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Modification request (contract #{modReq.contractId})</h3>
            <p className="text-sm text-slate-600 mb-2">New title: {modReq.newTitle}</p>
            <p className="text-sm text-slate-600 mb-2">New value: {modReq.newValue}</p>
            <p className="text-sm text-slate-600 mb-2">Submitted by: {truncateAddress(modReq.submittedBy)}</p>
            <p className="text-sm text-slate-600 mb-4">Approvals: {modReq.approvals}</p>
            {!modReq.isReviewed && (role === 'APPROVER' || role === 'AUDITOR') && (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleReviewModification(modReq.contractId, true)}
                  disabled={actioning === modReq.contractId}
                >
                  Approve mod
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleReviewModification(modReq.contractId, false)}
                  disabled={actioning === modReq.contractId}
                >
                  Reject mod
                </button>
              </div>
            )}
            <button type="button" className="btn-secondary mt-2" onClick={() => setModReq(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Audit log + fraud modal */}
      {auditOpen !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Audit log — contract #{auditOpen}</h3>
            {fraudFlag?.flagged && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">Fraud flag</p>
                  <p className="text-sm text-amber-700">{fraudFlag.reason}</p>
                  <p className="text-xs text-amber-600">{formatTs(fraudFlag.timestamp)}</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              {auditLogs.map((log, i) => (
                <div key={i} className="text-sm p-2 bg-slate-50 rounded">
                  <span className="font-medium">{log.action}</span> — {truncateAddress(log.actor)} — {formatTs(log.timestamp)}
                  {log.notes && <p className="text-slate-600 mt-1">{log.notes}</p>}
                </div>
              ))}
            </div>
            <button type="button" className="btn-secondary mt-4" onClick={() => { setAuditOpen(null); setAuditLogs([]); setFraudFlag(null); }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalContracts;
