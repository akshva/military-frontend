import { useState, useEffect } from 'react';
import { assignmentsAPI, commonAPI } from '../services/api';

function Assignments() {
  const [formData, setFormData] = useState({
    base_id: '',
    equipment_type_id: '',
    assigned_to: '',
    quantity: '',
    is_expended: false,
  });
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [filters, setFilters] = useState({
    base_id: '',
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadInitialData();
    loadAssignments();
  }, []);

  useEffect(() => {
    loadAssignments();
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
        setFilters(prev => ({ ...prev, base_id: user.base_id.toString() }));
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError(`Failed to load data: ${err.response?.data?.error || err.message || 'Please check if backend is running'}`);
    }
  };

  const loadAssignments = async () => {
    setLoading(true);
    setError('');
    try {
      const activeFilters = {};
      if (filters.base_id) activeFilters.base_id = filters.base_id;

      const response = await assignmentsAPI.getAll(activeFilters);
      setAssignments(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load assignments');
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
      await assignmentsAPI.create({
        base_id: parseInt(formData.base_id),
        equipment_type_id: parseInt(formData.equipment_type_id),
        assigned_to: formData.assigned_to,
        quantity: parseInt(formData.quantity),
        is_expended: formData.is_expended,
      });
      
      setSuccess('Assignment recorded successfully!');
      setFormData({
        base_id: user.role !== 'ADMIN' ? user.base_id.toString() : '',
        equipment_type_id: '',
        assigned_to: '',
        quantity: '',
        is_expended: false,
      });
      loadAssignments();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    setFilters({
      base_id: user.role !== 'ADMIN' ? user.base_id.toString() : '',
    });
  };

  const availableBases = user.role === 'ADMIN' 
    ? bases 
    : bases.filter(b => b.id === user.base_id);

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="mb-0">Assignments & Expenditures</h2>
          <p className="text-muted">Assign assets to personnel and track expenditures</p>
        </div>
      </div>

      {/* assignment form */}
      {(user.role === 'ADMIN' || user.role === 'BASE_COMMANDER') && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Create New Assignment</h5>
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
                {user.role === 'ADMIN' && (
                  <div className="col-md-3">
                    <label className="form-label">Base *</label>
                    <select
                      className="form-select"
                      value={formData.base_id}
                      onChange={(e) => setFormData({ ...formData, base_id: e.target.value })}
                      required
                    >
                      <option value="">Select Base</option>
                      {bases.map((base) => (
                        <option key={base.id} value={base.id}>
                          {base.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {user.role !== 'ADMIN' && (
                  <div className="col-md-3">
                    <label className="form-label">Base</label>
                    <input
                      type="text"
                      className="form-control"
                      value={bases.find(b => b.id === parseInt(formData.base_id))?.name || ''}
                      disabled
                    />
                  </div>
                )}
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
                  <label className="form-label">Assigned To *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.assigned_to}
                    onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                    placeholder="Personnel name or ID"
                    required
                  />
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
                <div className="col-md-12">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="is_expended"
                      checked={formData.is_expended}
                      onChange={(e) => setFormData({ ...formData, is_expended: e.target.checked })}
                    />
                    <label className="form-check-label" htmlFor="is_expended">
                      Mark as Expended
                    </label>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Recording...' : 'Record Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Filters</h5>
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
            <div className="col-md-3 d-flex align-items-end">
              <button className="btn btn-outline-secondary w-100" onClick={resetFilters}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* assignments table */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Assignments History</h5>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : assignments.length === 0 ? (
            <p className="text-muted text-center py-4">No assignments found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    {user.role === 'ADMIN' && <th>Base</th>}
                    <th>Equipment</th>
                    <th>Assigned To</th>
                    <th>Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td>{new Date(assignment.created_at).toLocaleDateString()}</td>
                      {user.role === 'ADMIN' && <td>{assignment.base_name}</td>}
                      <td>{assignment.equipment_name}</td>
                      <td>{assignment.assigned_to}</td>
                      <td>{assignment.quantity}</td>
                      <td>
                        {assignment.is_expended ? (
                          <span className="badge bg-danger">Expended</span>
                        ) : (
                          <span className="badge bg-success">Active</span>
                        )}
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

export default Assignments;

