import React, { useEffect, useState } from 'react';
import { getDepartments, createDepartment, deleteDepartment } from '../api/departmentService';

function DepartmentList({ userRole = 'Admin' }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const data = await getDepartments();
      setDepartments(data);
    } catch (err) {
      setError('Departmanlar yüklenirken bir hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await createDepartment({ name });
      setName('');
      fetchDepartments();
    } catch (err) {
      alert('Departman eklenirken hata oluştu!');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu departmanı silmek istediğinize emin misiniz?')) {
      try {
        await deleteDepartment(id);
        fetchDepartments(); // Listeyi yenile
      } catch (err) {
        console.error("Silme Hatası:", err);
        // Eğer backend'den gelen spesifik bir hata varsa gösterelim
        const msg = err.response?.data?.message || 'Silme işlemi başarısız oldu. Bu departmana bağlı personeller olabilir!';
        alert(msg);
      }
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial' }}>
      <h2>🏢 Departman Yönetimi</h2>

      {/* 🛑 Yeni Departman Ekleme Formu (Sadece Admin Görebilir) */}
      {userRole === 'Admin' && (
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
          <input
            type="text"
            placeholder="Departman Adı (Örn: Yazılım Geliştirme)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
          />
          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Ekle
          </button>
        </form>
      )}

      {/* Departman Tablosu */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: '#ef4444' }}>{error}</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
              {/* 🛑 ID Sütunu Yalnızca Admin'e Görünür */}
              {userRole === 'Admin' && <th style={{ padding: '12px' }}>ID</th>}
              <th style={{ padding: '12px' }}>Departman Adı</th>
              {/* 🛑 İşlemler Sütunu Yalnızca Admin'e Görünür */}
              {userRole === 'Admin' && <th style={{ padding: '12px' }}>İşlemler</th>}
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan={userRole === 'Admin' ? 3 : 1} style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  Henüz kayıtlı bir departman bulunmuyor.
                </td>
              </tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  {/* 🛑 ID Değeri Yalnızca Admin'e Görünür */}
                  {userRole === 'Admin' && <td style={{ padding: '12px' }}>{dept.id}</td>}
                  
                  <td style={{ padding: '12px' }}>{dept.name || dept.departmentName || '-'}</td>
                  
                  {/* 🛑 Sil Butonu Yalnızca Admin'e Görünür */}
                  {userRole === 'Admin' && (
                    <td style={{ padding: '12px' }}>
                      <button onClick={() => handleDelete(dept.id)} style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Sil
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DepartmentList;