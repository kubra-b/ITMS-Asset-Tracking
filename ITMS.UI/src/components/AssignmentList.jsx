import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { getAssignments, createAssignment, deleteAssignment } from '../api/assignmentService';
import { getAssets } from '../api/assetService';
import { getEmployees } from '../api/employeeService';

function AssignmentList() {
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 🔍 Arama State'i
  const [searchTerm, setSearchTerm] = useState('');

  // 📝 Form State'leri (Seçilen Cihaz ve Personel)
  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  // 🚀 Verileri Tek Bir Yerden Yükleme
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assignData, assetData, empData] = await Promise.all([
        getAssignments(),
        getAssets(),
        getEmployees()
      ]);
      setAssignments(assignData || []);
      setAssets(assetData || []);
      setEmployees(empData || []);
    } catch (err) {
      setError('Veriler yüklenirken bir hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  

  // ➕ Yeni Zimmet Oluşturma Fonksiyonu (handleCreate)
const handleCreate = async (e) => {
  e.preventDefault();

  if (!assetId || !employeeId) {
    alert("Lütfen hem varlık hem de personel seçiniz.");
    return;
  }

  const payload = {
    assetId: Number(assetId),
    employeeId: Number(employeeId),
    notes: 'Arayüzden atandı'
  };

  try {
    await createAssignment(payload);
    alert('Demirbaş başarıyla zimmetlendi.');
    setAssetId('');
    setEmployeeId('');
    fetchData(); // Varsa listeyi yenileme fonksiyonun
  } catch (err) {
    console.error("Zimmet atanırken hata oluştu:", err);
    // Backend'den dönen gerçek hata mesajını konsola basıyoruz
    if (err.response && err.response.data) {
      console.log("Backend Hata Detayı:", err.response.data);
    }
    alert('Zimmet atanırken bir hata oluştu.');
  }
};
  // 🗑️ Zimmet Silme / Kaldırma
  const handleDelete = async (id) => {
    if (window.confirm('Bu zimmet kaydını kaldırmak istediğinize emin misiniz?')) {
      try {
        await deleteAssignment(id);
        fetchData();
      } catch (err) {
        alert('İşlem başarısız oldu.');
      }
    }
  };

  // 🟢 Excel İndirme Fonksiyonu
  const exportToExcel = () => {
    const dataToExport = filteredAssignments.map((item) => ({
      'Zimmet ID': item.id,
      'Zimmetlenen Varlık': item.assetName || item.asset?.name || '-',
      'Zimmet Edilen Personel': item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '-'),
      'Zimmet Tarihi': item.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Zimmetler');
    XLSX.writeFile(workbook, 'ITMS_Zimmet_Listesi.xlsx');
  };

  // 🔍 Canlı Filtreleme Mantığı
  const filteredAssignments = assignments.filter((item) => {
    const term = searchTerm.toLowerCase();
    const assetName = (item.assetName || item.asset?.name || '').toLowerCase();
    const employeeName = (item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '')).toLowerCase();

    return assetName.includes(term) || employeeName.includes(term);
  });

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial' }}>
      
      {/* Üst Kısım: Başlık, Arama Kutusu ve Excel Butonu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📋 Zimmet Atama Yönetimi</h2>

        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="🔍 Personel veya Cihaz adı ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '10px 15px',
              width: '280px',
              borderRadius: '6px',
              border: '1px solid #3f3f46',
              backgroundColor: '#27272a',
              color: '#fff',
              outline: 'none'
            }}
          />

          <button
            onClick={exportToExcel}
            style={{
              padding: '10px 15px',
              backgroundColor: '#15803d',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            📊 Excel'e Aktar
          </button>
        </div>
      </div>

      {/* Yeni Zimmet Atama Formu */}
      <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
        <select
          value={assetId}
          onChange={(e) => setAssetId(e.target.value)}
          required
          style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        >
          <option value="">Varlık (Cihaz) Seçiniz...</option>
          {Array.isArray(assets) && assets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.name || asset.assetName || 'Cihaz'} - (SN: {asset.serialNumber || 'Yok'})
            </option>
          ))}
        </select>

        <select 
          value={employeeId} 
          onChange={(e) => setEmployeeId(e.target.value)}
          required
          style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        >
          <option value="">Personel Seçiniz...</option>
          {Array.isArray(employees) && employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.firstName ? `${emp.firstName} ${emp.lastName}` : (emp.fullName || emp.name || `Personel #${emp.id}`)}
            </option>
          ))}
        </select>

        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          + Zimmetle
        </button>
      </form>

      {/* Zimmet Tablosu */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: '#ef4444' }}>{error}</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
              <th style={{ padding: '12px' }}>ID</th>
              <th style={{ padding: '12px' }}>Zimmetlenen Varlık</th>
              <th style={{ padding: '12px' }}>Zimmet Edilen Personel</th>
              <th style={{ padding: '12px' }}>Tarih</th>
              <th style={{ padding: '12px' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssignments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  {searchTerm ? 'Aramanızla eşleşen zimmet kaydı bulunamadı.' : 'Henüz aktifi olan zimmet kaydı bulunmuyor.'}
                </td>
              </tr>
            ) : (
              filteredAssignments.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  <td style={{ padding: '12px' }}>{item.id}</td>
                  <td style={{ padding: '12px' }}>
  {item.assetTag || item.assetName || item.asset?.name || '-'}
</td>
                  <td style={{ padding: '12px' }}>{item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '-')}</td>
                  <td style={{ padding: '12px' }}>{item.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => handleDelete(item.id)} style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      Zimmeti Kaldır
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

export default AssignmentList;