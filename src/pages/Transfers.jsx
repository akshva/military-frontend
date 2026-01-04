import { useState, useEffect } from 'react';
import { transfersAPI, commonAPI } from '../services/api';

function Transfers() {
  const [formData, setFormData] = useState({
    from_base_id: '',
    to_base_id: '',
    equipment_type_id: '',
    quantity: '',
  });
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadInitialData();
    loadTransfers();
  }, []);

  const loadInitialData = async () => {
    try {
      const [basesRes, equipmentRes] = await Promise.all([
        commonAPI.getBases(),
        commonAPI.getEquipmentTypes(),
      ]);
      setBases(basesRes.data);
      setEquipmentTypes(equipmentRes.data);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError(`Failed to load data: ${err.response?.data?.error || err.message || 'Please check if backend is running'}`);
    }
  };

  const loadTransfers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await transfersAPI.getAll();
      setTransfers(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load transfers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    if (formData.from_base_id === formData.to_base_id) {
      setError('From base and To base cannot be the same');
      setSubmitting(false);
      return;
    }

    try {
      await transfersAPI.create({
        from_base_id: parseInt(formData.from_base_id),
        to_base_id: parseInt(formData.to_base_id),
        equipment_type_id: parseInt(formData.equipment_type_id),
        quantity: parseInt(formData.quantity),
      });
      
      setSuccess('Transfer recorded successfully!');
      setFormData({
        from_base_id: '',
        to_base_id: '',
        equipment_type_id: '',
        quantity: '',
      });
      loadTransfers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record transfer');
    } finally {
      setSubmitting(false);
    }
  };


  const availableBases = user.role === 'ADMIN' 
    ? bases 
    : bases.filter(b => b.id === user.base_id);

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="mb-0">Transfers</h2>
          <p className="text-muted">Transfer assets between bases</p>
        </div>
      </div>

      {/* transfer form */}
      {(user.role === 'ADMIN' || user.role === 'LOGISTICS_OFFICER') && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Create New Transfer</h5>
          </div>
          <div className="card-body">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="alert alert-success" role="alert">
                {success}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">From Base *</label>
                  <select
                    className="form-select"
                    value={formData.from_base_id}
                    onChange={(e) => setFormData({ ...formData, from_base_id: e.target.value })}
                    required
                  >
                    <option value="">Select Base</option>
                    {user.role === 'ADMIN' ? (
                      bases.map((base) => (
                        <option key={base.id} value={base.id}>
                          {base.name}
                        </option>
                      ))
                    ) : (
                      <option value={user.base_id}>
                        {bases.find(b => b.id === user.base_id)?.name}
                      </option>
                    )}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">To Base *</label>
                  <select
                    className="form-select"
                    value={formData.to_base_id}
                    onChange={(e) => setFormData({ ...formData, to_base_id: e.target.value })}
                    required
                  >
                    <option value="">Select Base</option>
                    {bases
                      .filter(b => b.id !== parseInt(formData.from_base_id))
                      .map((base) => (
                        <option key={base.id} value={base.id}>
                          {base.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Equipment Type *</label>
                  <select
                    className="form-select"
                    value={formData.equipment_type_id}
                    onChange={(e) => setFormData({ ...formData, equipment_type_id: e.target.value })}
                    required
                  >
                    <option value="">Select Equipment</option>
                    {equipmentTypes.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Quantity *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    min="1"
                    required
                  />
                </div>
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Transferring...' : 'Create Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* transfers table */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Transfer History</h5>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : transfers.length === 0 ? (
            <p className="text-muted text-center py-4">No transfers found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>From Base</th>
                    <th>To Base</th>
                    <th>Equipment</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {transfers.map((transfer) => (
                    <tr key={transfer.id}>
                      <td>{new Date(transfer.created_at).toLocaleDateString()}</td>
                      <td>{transfer.from_base}</td>
                      <td>{transfer.to_base}</td>
                      <td>{transfer.equipment}</td>
                      <td>{transfer.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Transfers;

