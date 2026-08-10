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

  // ➕ Yeni Zimmet Oluşturma Fonksiyonu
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
      fetchData();
    } catch (err) {
      console.error("Zimmet atanırken hata oluştu:", err);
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
        setAssignments((prev) => prev.filter((item) => item.id !== id));
        fetchData();
      } catch (err) {
        alert('İşlem başarısız oldu.');
      }
    }
  };

  // 🟢 Excel İndirme Fonksiyonu (Gelişmiş Alanlar İle)
 // 🟢 Excel İndirme Fonksiyonu (Gelişmiş Alanlar İle)
  const exportToExcel = () => {
    const dataToExport = filteredAssignments.map((item) => ({
      'Zimmet ID': item.id,
      'Sicil No': item.registrationNumber || item.employeeRegistrationNumber || '-',
      'Zimmet Edilen Personel': item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '-'),
      'Departman': item.departmentName || item.department?.name || '-', // 👈 YENİ EKLENEN SATIR
      'Zimmetlenen Varlık / Etiket': item.assetTag || item.assetName || item.asset?.name || '-',
      'Seri No': item.serialNumber || '-',
      'Zimmet Tarihi': item.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Zimmetler');
    XLSX.writeFile(workbook, 'ITMS_Zimmet_Listesi.xlsx');
  };

  // 🔍 Gelişmiş Canlı Filtreleme Mantığı (Sicil No, Personel Adı, Cihaz Adı, Seri No)
 // 🔍 Gelişmiş Canlı Filtreleme Mantığı (Sicil No, Personel Adı, Departman, Cihaz Adı, Seri No)
  const filteredAssignments = assignments.filter((item) => {
    if (!searchTerm || !searchTerm.trim()) return true;

    const term = searchTerm.trim().toLowerCase();

    const regNo = String(item.registrationNumber || item.employeeRegistrationNumber || '').toLowerCase();
    const empName = String(item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '')).toLowerCase();
    const deptName = String(item.departmentName || item.department?.name || '').toLowerCase(); // 👈 BURAYI EKLEDİK
    const assetTag = String(item.assetTag || item.assetName || item.asset?.name || '').toLowerCase();
    const serialNo = String(item.serialNumber || '').toLowerCase();

    return (
      regNo.includes(term) ||
      empName.includes(term) ||
      deptName.includes(term) || // 👈 BURAYI EKLEDİK
      assetTag.includes(term) ||
      serialNo.includes(term)
    );
  
    // 🎯 Hangi alanda eşleşirse onu süz
    return (
      regNo.includes(term) ||
      empName.includes(term) ||
      assetTag.includes(term) ||
      serialNo.includes(term)
    );
  });

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial' }}>
      
      {/* Üst Kısım: Başlık, Arama Kutusu ve Excel Butonu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📋 Zimmet Atama Yönetimi</h2>

        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="🔍 Sicil No, Personel, Cihaz veya Seri No ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '10px 15px',
              width: '320px',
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
              {asset.name || asset.assetName || asset.assetTag || 'Cihaz'} - (SN: {asset.serialNumber || 'Yok'})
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
              {emp.registrationNumber ? `[${emp.registrationNumber}] ` : ''} 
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
              <th style={{ padding: '12px' }}>Sicil No</th>
              <th style={{ padding: '12px' }}>Zimmet Edilen Personel</th>
              <th style={{ padding: '12px' }}>Zimmetlenen Varlık</th>
              <th style={{ padding: '12px' }}>Departman</th>
              <th style={{ padding: '12px' }}>Seri No</th>
              <th style={{ padding: '12px' }}>Tarih</th>
              <th style={{ padding: '12px' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssignments.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  {searchTerm ? 'Aramanızla eşleşen zimmet kaydı bulunamadı.' : 'Henüz aktifi olan zimmet kaydı bulunmuyor.'}
                </td>
              </tr>
            ) : (
              filteredAssignments.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  {/* 1. ID */}
                  <td style={{ padding: '12px' }}>{item.id}</td>

                  {/* 2. Sicil No */}
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#60a5fa' }}>
                    {item.registrationNumber || item.employeeRegistrationNumber || '-'}
                  </td>

                  {/* 3. Zimmet Edilen Personel */}
                  <td style={{ padding: '12px' }}>
                    {item.employeeName || (item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : '-')}
                  </td>

                  {/* 4. Zimmetlenen Varlık / Cihaz */}
                  <td style={{ padding: '12px' }}>
                    {item.assetTag || item.assetName || item.asset?.name || '-'}
                  </td>

                 {/* 5. Departman */}
                  <td style={{ padding: '12px' }}>
                    <span className="badge bg-secondary">
                      {item.departmentName || 
                       item.department?.name || 
                       item.employee?.departmentName || 
                       item.employee?.department?.name || 
                       '-'}
                    </span>
                  </td>

                  {/* 6. Seri No */}
                  <td style={{ padding: '12px', color: '#a1a1aa' }}>
                    {item.serialNumber || '-'}
                  </td>

                  {/* 7. Tarih */}
                  <td style={{ padding: '12px' }}>
                    {item.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'}
                  </td>

                  {/* 8. İşlemler */}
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