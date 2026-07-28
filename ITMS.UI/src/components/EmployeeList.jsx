import React, { useEffect, useState } from 'react';
import { getEmployees, createEmployee, deleteEmployee } from '../api/employeeService';
import { getDepartments } from '../api/departmentService';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State'leri
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empData, deptData] = await Promise.all([
        getEmployees(),
        getDepartments()
      ]);
      setEmployees(empData);
      setDepartments(deptData);
    } catch (err) {
      setError('Veriler yüklenirken bir hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName) return;

    try {
      await createEmployee({
        firstName,
        lastName,
        email,
        departmentId: departmentId ? parseInt(departmentId) : null
      });
      setFirstName('');
      setLastName('');
      setEmail('');
      setDepartmentId('');
      fetchData();
    } catch (err) {
      alert('Personel eklenirken hata oluştu!');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu personeli silmek istediğinize emin misiniz?')) {
      try {
        await deleteEmployee(id);
        fetchData();
      } catch (err) {
        alert('Silme işlemi başarısız oldu.');
      }
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial' }}>
      <h2>👥 Personel Yönetimi</h2>

      {/* Yeni Personel Ekleme Formu */}
      <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
        <input
          type="text"
          placeholder="Adı"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <input
          type="text"
          placeholder="Soyadı"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <input
          type="email"
          placeholder="E-posta"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        >
          <option value="">Departman Seçiniz...</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name || dept.departmentName}
            </option>
          ))}
        </select>
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          + Ekle
        </button>
      </form>

      {/* Personel Tablosu */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: '#ef4444' }}>{error}</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
              <th style={{ padding: '12px' }}>ID</th>
              <th style={{ padding: '12px' }}>Ad Soyad</th>
              <th style={{ padding: '12px' }}>E-posta</th>
              <th style={{ padding: '12px' }}>Departman</th>
              <th style={{ padding: '12px' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>Henüz kayıtlı bir personel bulunmuyor.</td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  <td style={{ padding: '12px' }}>{emp.id}</td>
                  <td style={{ padding: '12px' }}>{`${emp.firstName || ''} ${emp.lastName || ''}`}</td>
                  <td style={{ padding: '12px' }}>{emp.email || '-'}</td>
                  <td style={{ padding: '12px' }}>{emp.departmentName || emp.department?.name || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => handleDelete(emp.id)} style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      Sil
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeeList;