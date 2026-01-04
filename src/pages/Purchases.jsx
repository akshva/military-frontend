import { useState, useEffect } from 'react';
import { purchasesAPI, commonAPI } from '../services/api';

function Purchases() {
  const [formData, setFormData] = useState({
    base_id: '',
    equipment_type_id: '',
    quantity: '',
  });
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [filters, setFilters] = useState({
    base_id: '',
    equipment_type_id: '',
    start_date: '',
    end_date: '',
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadInitialData();
    loadPurchases();
  }, []);

  useEffect(() => {
    loadPurchases();
  }, [filters]);

  const loadInitialData = async () => {
    try {
      const [basesRes, equipmentRes] = await Promise.all([
        commonAPI.getBases(),
        commonAPI.getEquipmentTypes(),
      ]);
      setBases(basesRes.data);
      setEquipmentTypes(equipmentRes.data);
      

      if (user.role !== 'ADMIN' && user.base_id) {
        setFormData(prev => ({ ...prev, base_id: user.base_id.toString() }));
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError(`Failed to load data: ${err.response?.data?.error || err.message || 'Please check if backend is running'}`);
    }
  };

  const loadPurchases = async () => {
    setLoading(true);
    setError('');
    try {
      const activeFilters = {};
      if (filters.base_id) activeFilters.base_id = filters.base_id;
      if (filters.equipment_type_id) activeFilters.equipment_type_id = filters.equipment_type_id;
      if (filters.start_date) activeFilters.start_date = filters.start_date;
      if (filters.end_date) activeFilters.end_date = filters.end_date;

      const response = await purchasesAPI.getAll(activeFilters);
      setPurchases(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load purchases');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await purchasesAPI.create({
        base_id: parseInt(formData.base_id),
        equipment_type_id: parseInt(formData.equipment_type_id),
        quantity: parseInt(formData.quantity),
      });
      
      setSuccess('Purchase recorded successfully!');
      setFormData({
        base_id: user.role !== 'ADMIN' ? user.base_id.toString() : '',
        equipment_type_id: '',
        quantity: '',
      });
      loadPurchases();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    setFilters({
      base_id: '',
      equipment_type_id: '',
      start_date: '',
      end_date: '',
    });
  };


  const availableBases = user.role === 'ADMIN' 
    ? bases 
    : bases.filter(b => b.id === user.base_id);

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="mb-0">Purchases</h2>
          <p className="text-muted">Record and view asset purchases</p>
        </div>
      </div>

      {/* purchase form */}
      {(user.role === 'ADMIN' || user.role === 'LOGISTICS_OFFICER') ? (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Record New Purchase</h5>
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
            {bases.length === 0 && (
              <div className="alert alert-warning" role="alert">
                ⚠️ Loading bases... If this persists, check backend connection.
              </div>
            )}
            {equipmentTypes.length === 0 && (
              <div className="alert alert-warning" role="alert">
                ⚠️ Loading equipment types... If this persists, check backend connection.
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {user.role === 'ADMIN' && (
                  <div className="col-md-4">
                    <label className="form-label">Base *</label>
                    <select
                      className="form-select"
                      value={formData.base_id}
                      onChange={(e) => setFormData({ ...formData, base_id: e.target.value })}
                      required
                      disabled={bases.length === 0}
                    >
                      <option value="">{bases.length === 0 ? 'Loading...' : 'Select Base'}</option>
                      {bases.map((base) => (
                        <option key={base.id} value={base.id}>
                          {base.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {user.role !== 'ADMIN' && (
                  <div className="col-md-4">
                    <label className="form-label">Base</label>
                    <input
                      type="text"
                      className="form-control"
                      value={bases.find(b => b.id === parseInt(formData.base_id))?.name || 'Loading...'}
                      disabled
                    />
                  </div>
                )}
                <div className="col-md-4">
                  <label className="form-label">Equipment Type *</label>
                  <select
                    className="form-select"
                    value={formData.equipment_type_id}
                    onChange={(e) => setFormData({ ...formData, equipment_type_id: e.target.value })}
                    required
                    disabled={equipmentTypes.length === 0}
                  >
                    <option value="">{equipmentTypes.length === 0 ? 'Loading...' : 'Select Equipment'}</option>
                    {equipmentTypes.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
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
                <button type="submit" className="btn btn-primary" disabled={submitting || bases.length === 0 || equipmentTypes.length === 0}>
                  {submitting ? 'Recording...' : 'Record Purchase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          You need ADMIN or LOGISTICS_OFFICER role to record purchases. Current role: {user.role}
        </div>
      )}

      {/* filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Purchase History Filters</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            {user.role === 'ADMIN' && (
              <div className="col-md-3">
                <label className="form-label">Base</label>
                <select
                  className="form-select"
                  value={filters.base_id}
                  onChange={(e) => handleFilterChange('base_id', e.target.value)}
                >
                  <option value="">All Bases</option>
                  {bases.map((base) => (
                    <option key={base.id} value={base.id}>
                      {base.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="col-md-3">
              <label className="form-label">Equipment Type</label>
              <select
                className="form-select"
                value={filters.equipment_type_id}
                onChange={(e) => handleFilterChange('equipment_type_id', e.target.value)}
              >
                <option value="">All Equipment</option>
                {equipmentTypes.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={filters.start_date}
                onChange={(e) => handleFilterChange('start_date', e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                value={filters.end_date}
                onChange={(e) => handleFilterChange('end_date', e.target.value)}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-outline-secondary w-100" onClick={resetFilters}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* purchases table */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Purchase History</h5>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : purchases.length === 0 ? (
            <p className="text-muted text-center py-4">No purchases found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    {user.role === 'ADMIN' && <th>Base</th>}
                    <th>Equipment</th>
                    <th>Quantity</th>
                    <th>Movement Type</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((purchase) => (
                    <tr key={purchase.id}>
                      <td>{new Date(purchase.created_at).toLocaleDateString()}</td>
                      {user.role === 'ADMIN' && <td>{purchase.base_name}</td>}
                      <td>{purchase.equipment_name}</td>
                      <td>{purchase.quantity}</td>
                      <td>
                        <span className="badge bg-success">{purchase.movement_type}</span>
                      </td>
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

export default Purchases;

