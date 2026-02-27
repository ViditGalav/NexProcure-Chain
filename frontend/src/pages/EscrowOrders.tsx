import React, { useEffect, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  createEscrowOrderOnChain,
  getEscrowOrdersFor,
  confirmOrderOnChain,
  markDeliveredOnChain,
  cancelOrderOnChain,
  hasEscrowDeployment,
  EscrowOrderView,
} from '../services/blockchain';
import { ArrowRight, Check, Package, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { truncateAddress } from '../utils/formatters';

const EscrowOrders: React.FC = () => {
  const { signer, address } = useWallet();
  const [orders, setOrders] = useState<EscrowOrderView[]>([]);
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [seller, setSeller] = useState('');
  const [amount, setAmount] = useState('');
  const [productRef, setProductRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [actioning, setActioning] = useState<number | null>(null);
  const escrowDeployed = hasEscrowDeployment();

  async function loadOrders() {
    if (!address) {
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      const result = await getEscrowOrdersFor(address, role);
      setOrders(result);
    } catch {
      toast.error('Failed to load escrow orders');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, [address, role]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signer || !address) {
      toast.error('Connect your wallet first');
      return;
    }
    if (!escrowDeployed) {
      toast.error('Escrow contracts not deployed. Run deploy script first.');
      return;
    }
    if (!seller || !amount || !productRef) {
      toast.error('Fill all fields');
      return;
    }
    try {
      const parsedAmount = Number(amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        toast.error('Invalid amount');
        return;
      }
      await createEscrowOrderOnChain(signer, seller, parsedAmount, productRef);
      setSeller('');
      setAmount('');
      setProductRef('');
      await loadOrders();
    } catch {
      // errors already toasted in blockchain service
    }
  };

  const handleConfirm = async (orderId: number) => {
    if (!signer) return;
    setActioning(orderId);
    try {
      await confirmOrderOnChain(signer, orderId);
      await loadOrders();
    } finally {
      setActioning(null);
    }
  };

  const handleMarkDelivered = async (orderId: number) => {
    if (!signer) return;
    setActioning(orderId);
    try {
      await markDeliveredOnChain(signer, orderId);
      await loadOrders();
    } finally {
      setActioning(null);
    }
  };

  const handleCancel = async (orderId: number) => {
    if (!signer) return;
    setActioning(orderId);
    try {
      await cancelOrderOnChain(signer, orderId);
      await loadOrders();
    } finally {
      setActioning(null);
    }
  };

  const isSeller = (o: EscrowOrderView) => address && o.seller.toLowerCase() === address.toLowerCase();
  const isBuyer = (o: EscrowOrderView) => address && o.buyer.toLowerCase() === address.toLowerCase();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Escrow Orders</h1>
          <p className="text-slate-500 text-sm mt-1">
            Lock PTKN when a contract is signed, then release funds only after delivery is confirmed. This closes the
            loop from awarded tender to real payment.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 rounded-full px-3 py-1 border border-slate-200">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Created
          <span className="h-[1px] w-4 bg-slate-300 mx-1" />
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Confirmed
          <span className="h-[1px] w-4 bg-slate-300 mx-1" />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Delivered
          <span className="h-[1px] w-4 bg-slate-300 mx-1" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Cancelled
        </div>
      </div>

      {!escrowDeployed && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
          Escrow contracts are not deployed. Run <code className="bg-amber-100 px-1 rounded">npx hardhat run scripts/deploy.ts --network localhost</code> and copy ABIs to frontend, then refresh.
        </div>
      )}

      {/* Create Order Form */}
      <div className="mb-8 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Create New Escrow Order</h2>
        <form className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end" onSubmit={handleCreate}>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Seller Address</label>
            <input
              type="text"
              className="input !text-xs"
              value={seller}
              onChange={e => setSeller(e.target.value)}
              placeholder="0x..."
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Amount (PTKN)</label>
            <input
              type="number"
              className="input !text-xs"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min="0"
              step="0.0001"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Product Reference</label>
            <input
              type="text"
              className="input !text-xs"
              value={productRef}
              onChange={e => setProductRef(e.target.value)}
              placeholder="e.g. PO-2026-001"
            />
          </div>
          <button
            type="submit"
            className="btn-primary flex items-center justify-center gap-2 !py-2.5 text-sm"
            disabled={loading || !escrowDeployed}
          >
            <span>Create Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Role Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 text-sm">
          <button
            className={`px-3 py-1.5 rounded-full border text-xs font-medium ${
              role === 'buyer' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'
            }`}
            onClick={() => setRole('buyer')}
          >
            As Buyer
          </button>
          <button
            className={`px-3 py-1.5 rounded-full border text-xs font-medium ${
              role === 'seller' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'
            }`}
            onClick={() => setRole('seller')}
          >
            As Seller
          </button>
        </div>
        <button onClick={() => loadOrders()} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
          Refresh
        </button>
      </div>

      {/* Orders Table */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-slate-500">
          No {role === 'buyer' ? 'created' : 'received'} orders yet for this wallet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm bg-white border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50">
              <tr className="text-left border-b border-slate-200">
                <th className="py-2 px-3">ID</th>
                <th className="py-2 px-3">Buyer</th>
                <th className="py-2 px-3">Seller</th>
                <th className="py-2 px-3">Amount (PTKN)</th>
                <th className="py-2 px-3">State</th>
                <th className="py-2 px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.orderId} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-2 px-3">{o.orderId}</td>
                  <td className="py-2 px-3">{truncateAddress(o.buyer)}</td>
                  <td className="py-2 px-3">{truncateAddress(o.seller)}</td>
                  <td className="py-2 px-3">{o.amount}</td>
                  <td className="py-2 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        o.state === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : o.state === 'Cancelled'
                            ? 'bg-slate-100 text-slate-600'
                            : o.state === 'Confirmed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {o.state}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    {actioning === o.orderId ? (
                      <span className="text-xs text-slate-400">Processing...</span>
                    ) : o.state === 'Created' && isSeller(o) ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700"
                        onClick={() => handleConfirm(o.orderId)}
                      >
                        <Check className="w-3 h-3" /> Confirm
                      </button>
                    ) : o.state === 'Confirmed' && isSeller(o) ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded text-xs font-medium hover:bg-emerald-700"
                        onClick={() => handleMarkDelivered(o.orderId)}
                      >
                        <Package className="w-3 h-3" /> Mark Delivered
                      </button>
                    ) : o.state === 'Created' && isBuyer(o) ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-600 text-white rounded text-xs font-medium hover:bg-slate-700"
                        onClick={() => handleCancel(o.orderId)}
                      >
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EscrowOrders;

