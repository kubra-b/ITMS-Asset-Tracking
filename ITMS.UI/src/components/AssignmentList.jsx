import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { getAssignments, createAssignment, deleteAssignment } from '../api/assignmentService';
import { getAssets } from '../api/assetService';
import { getEmployees } from '../api/employeeService';
import axiosInstance from '../api/axiosInstance'; // Servis çağrısı direkt axios ile güvenceye alındı

function AssignmentList({ userRole = 'Admin' }) {
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 🔍 Arama State'i
  const [searchTerm, setSearchTerm] = useState('');

  // 📝 Form State'leri (Yeni Zimmet)
  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  // 🎯 GÜNCELLEME STATE'LERİ
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editAssetId, setEditAssetId] = useState('');
  const [editEmployeeId, setEditEmployeeId] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // 🚀 Verileri Yükleme
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assignData, assetData, empData] = await Promise.all([
        getAssignments().catch(() => []),
        getAssets().catch(() => []),
        getEmployees().catch(() => [])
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

  // ➕ Yeni Zimmet Oluşturma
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

  // 🎯 Düzenle Butonuna Basıldığında Modal Aç
  const handleEditClick = (item) => {
    setEditingAssignment(item);
    setEditAssetId(item?.assetId || item?.asset?.id || item?.AssetId || '');
    setEditEmployeeId(item?.employeeId || item?.employee?.id || item?.EmployeeId || '');
  };

  // 🎯 Zimmet Güncelleme Fonksiyonu
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    if (!editAssetId || !editEmployeeId) {
      alert('Lütfen hem varlık hem de personel seçiniz.');
      return;
    }

    setUpdateLoading(true);
    const assignId = editingAssignment?.id || editingAssignment?.Id;

    const payload = {
      id: assignId,
      Id: assignId,
      assetId: Number(editAssetId),
      AssetId: Number(editAssetId),
      employeeId: Number(editEmployeeId),
      EmployeeId: Number(editEmployeeId),
      notes: editingAssignment?.notes || 'Arayüzden güncellendi'
    };

    try {
      await axiosInstance.put(`/AssetAssignments/${assignId}`, payload);
      alert('Zimmet kaydı başarıyla güncellendi.');
      setEditingAssignment(null);
      fetchData();
    } catch (err) {
      console.error("Zimmet güncellenirken hata oluştu:", err);
      alert('Zimmet güncellenirken bir hata oluştu!');
    } finally {
      setUpdateLoading(false);
    }
  };

  // 🟢 Excel İndirme
  const exportToExcel = () => {
    const dataToExport = filteredAssignments.map((item) => ({
      'Zimmet ID': item?.id || '-',
      'Sicil No': item?.registrationNumber || item?.employeeRegistrationNumber || item?.employee?.registrationNumber || '-',
      'Zimmet Edilen Personel': item?.employeeName || (item?.employee ? `${item.employee.firstName || ''} ${item.employee.lastName || ''}`.trim() : '-'),
      'Departman': item?.departmentName || item?.department?.name || item?.employee?.departmentName || item?.employee?.department?.name || '-',
      'Zimmetlenen Varlık / Etiket': item?.assetTag || item?.assetName || item?.asset?.name || '-',
      'Seri No': item?.serialNumber || item?.asset?.serialNumber || '-',
      'Zimmet Tarihi': item?.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Zimmetler');
    XLSX.writeFile(workbook, 'ITMS_Zimmet_Listesi.xlsx');
  };

  // 🔍 Canlı Filtreleme
  const filteredAssignments = (assignments || []).filter((item) => {
    if (!searchTerm || !searchTerm.trim()) return true;

    const term = searchTerm.trim().toLowerCase();

    const regNo = String(item?.registrationNumber || item?.employeeRegistrationNumber || item?.employee?.registrationNumber || '').toLowerCase();
    const empName = String(item?.employeeName || (item?.employee ? `${item.employee.firstName || ''} ${item.employee.lastName || ''}` : '')).toLowerCase();
    const deptName = String(item?.departmentName || item?.department?.name || item?.employee?.departmentName || item?.employee?.department?.name || '').toLowerCase();
    const assetTag = String(item?.assetTag || item?.assetName || item?.asset?.name || '').toLowerCase();
    const serialNo = String(item?.serialNumber || item?.asset?.serialNumber || '').toLowerCase();

    return (
      regNo.includes(term) ||
      empName.includes(term) ||
      deptName.includes(term) ||
      assetTag.includes(term) ||
      serialNo.includes(term)
    );
  });

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial', position: 'relative' }}>
      
      {/* Üst Kısım */}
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

      {/* 🛑 Zimmet Atama Formu (Sadece Admin Görebilir) */}
      {userRole === 'Admin' && (
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
          <select
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            required
            style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
          >
            <option value="">Varlık (Cihaz) Seçiniz...</option>
            {Array.isArray(assets) && assets.map((asset) => (
              <option key={asset?.id || asset?.Id} value={asset?.id || asset?.Id}>
                {asset?.name || asset?.assetName || asset?.assetTag || 'Cihaz'} - (SN: {asset?.serialNumber || 'Yok'})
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
              <option key={emp?.id || emp?.Id} value={emp?.id || emp?.Id}>
                {(emp?.registrationNumber || emp?.RegistrationNumber) ? `[${emp.registrationNumber || emp.RegistrationNumber}] ` : ''} 
                {emp?.firstName ? `${emp.firstName} ${emp.lastName}` : (emp?.fullName || emp?.FullName || emp?.name || `Personel #${emp?.id}`)}
              </option>
            ))}
          </select>

          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Zimmetle
          </button>
        </form>
      )}

      {/* Tablo */}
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
              <th style={{ padding: '12px' }}>Sicil No</th>
              <th style={{ padding: '12px' }}>Zimmet Edilen Personel</th>
              <th style={{ padding: '12px' }}>Zimmetlenen Varlık</th>
              <th style={{ padding: '12px' }}>Departman</th>
              <th style={{ padding: '12px' }}>Seri No</th>
              <th style={{ padding: '12px' }}>Tarih</th>
              {/* 🛑 İşlemler Sütunu Yalnızca Admin'e Görünür */}
              {userRole === 'Admin' && <th style={{ padding: '12px' }}>İşlemler</th>}
            </tr>
          </thead>
          <tbody>
            {filteredAssignments.length === 0 ? (
              <tr>
                <td colSpan={userRole === 'Admin' ? 8 : 6} style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  {searchTerm ? 'Aramanızla eşleşen zimmet kaydı bulunamadı.' : 'Henüz aktifi olan zimmet kaydı bulunmuyor.'}
                </td>
              </tr>
            ) : (
              filteredAssignments.map((item) => (
                <tr key={item?.id || item?.Id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  {/* 🛑 ID Değeri Yalnızca Admin'e Görünür */}
                  {userRole === 'Admin' && <td style={{ padding: '12px' }}>{item?.id || item?.Id}</td>}

                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#60a5fa' }}>
                    {item?.registrationNumber || item?.employeeRegistrationNumber || item?.employee?.registrationNumber || '-'}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item?.employeeName || (item?.employee ? `${item.employee.firstName || ''} ${item.employee.lastName || ''}`.trim() : '-')}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item?.assetTag || item?.assetName || item?.asset?.name || '-'}
                  </td>

                  <td style={{ padding: '12px' }}>
                    <span style={{ backgroundColor: '#3f3f46', padding: '4px 8px', borderRadius: '4px', fontSize: '13px' }}>
                      {item?.departmentName || 
                       item?.department?.name || 
                       item?.employee?.departmentName || 
                       item?.employee?.department?.name || 
                       '-'}
                    </span>
                  </td>

                  <td style={{ padding: '12px', color: '#a1a1aa' }}>
                    {item?.serialNumber || item?.asset?.serialNumber || '-'}
                  </td>

                  <td style={{ padding: '12px' }}>
                    {item?.assignedDate ? new Date(item.assignedDate).toLocaleDateString('tr-TR') : '-'}
                  </td>

                  {/* 🛑 Güncelle ve Kaldır Butonları Yalnızca Admin'e Görünür */}
                  {userRole === 'Admin' && (
                    <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEditClick(item)}
                        style={{ padding: '6px 12px', backgroundColor: '#eab308', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        Güncelle
                      </button>

                      <button 
                        onClick={() => handleDelete(item?.id || item?.Id)} 
                        style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Kaldır
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* GÜNCELLEME MODALI (Sadece Admin Güncelleme Yapabileceği İçin) */}
      {userRole === 'Admin' && editingAssignment && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#27272a',
            padding: '25px',
            borderRadius: '8px',
            width: '450px',
            border: '1px solid #3f3f46',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#f4f4f5' }}>
              ✏️ Zimmet Kaydını Güncelle (#{editingAssignment?.id || editingAssignment?.Id})
            </h3>

            <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Varlık (Cihaz)</label>
                <select
                  value={editAssetId}
                  onChange={(e) => setEditAssetId(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                >
                  <option value="">Varlık Seçiniz...</option>
                  {assets.map((asset) => (
                    <option key={asset?.id || asset?.Id} value={asset?.id || asset?.Id}>
                      {asset?.name || asset?.assetName || asset?.assetTag || 'Cihaz'} - (SN: {asset?.serialNumber || 'Yok'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Personel</label>
                <select
                  value={editEmployeeId}
                  onChange={(e) => setEditEmployeeId(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                >
                  <option value="">Personel Seçiniz...</option>
                  {employees.map((emp) => (
                    <option key={emp?.id || emp?.Id} value={emp?.id || emp?.Id}>
                      {(emp?.registrationNumber || emp?.RegistrationNumber) ? `[${emp.registrationNumber || emp.RegistrationNumber}] ` : ''} 
                      {emp?.firstName ? `${emp.firstName} ${emp.lastName}` : (emp?.fullName || emp?.FullName || emp?.name || `Personel #${emp?.id}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingAssignment(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#52525b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={updateLoading}
                  style={{ padding: '8px 16px', backgroundColor: '#eab308', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  {updateLoading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssignmentList;