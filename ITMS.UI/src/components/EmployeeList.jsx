import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance'; // axiosInstance yolunu kontrol et

export default function EmployeeList({ userRole = 'Admin' }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Yeni Personel Ekleme Form State'leri
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [loading, setLoading] = useState(false);

  // 🎯 GÜNCELLEME STATE'LERİ
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editRegistrationNumber, setEditRegistrationNumber] = useState('');
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDepartmentId, setEditDepartmentId] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // 1. Personelleri Getir
  const fetchEmployees = async () => {
    try {
      const res = await axiosInstance.get('/Employees');
      console.log("=== BACKEND'DEN GELEN PERSONEL LİSTESİ ===", res.data);
      setEmployees(res.data || []);
    } catch (err) {
      console.error("Personeller çekilirken hata:", err);
    }
  };

  // 2. Departmanları Getir
  const fetchDeps = async () => {
    try {
      const res = await axiosInstance.get('/Departments');
      setDepartments(res.data || []);
    } catch (err) {
      console.error("Departmanlar çekilirken hata:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchDeps();
  }, []);

  // 3. Personel Ekle (POST)
  const handleCreate = async (e) => {
    e.preventDefault();

    if (!registrationNumber.trim() || !firstName.trim() || !lastName.trim() || !email.trim()) {
      alert("Lütfen Sicil No, Ad, Soyad ve E-posta alanlarını doldurun!");
      return;
    }

    setLoading(true);

    const payload = {
      registrationNumber: registrationNumber.trim(),
      RegistrationNumber: registrationNumber.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      FirstName: firstName.trim(),
      LastName: lastName.trim(),
      name: `${firstName.trim()} ${lastName.trim()}`,
      email: email.trim(),
      Email: email.trim(),
      departmentId: departmentId ? Number(departmentId) : null,
      DepartmentId: departmentId ? Number(departmentId) : null
    };

    try {
      await axiosInstance.post('/Employees', payload);
      alert("Personel başarıyla eklendi! 🎉");
      setRegistrationNumber('');
      setFirstName('');
      setLastName('');
      setEmail('');
      setDepartmentId('');
      fetchEmployees();
    } catch (err) {
      console.error("Personel Ekleme Hatası Detayı:", err.response?.data || err);
      alert("Personel eklenirken hata oluştu!");
    } finally {
      setLoading(false);
    }
  };

  // 4. Personel Sil (DELETE)
  const handleDelete = async (id) => {
    if (!window.confirm(`ID: ${id} olan personeli silmek istediğinize emin misiniz?`)) return;

    try {
      await axiosInstance.delete(`Employees/${id}`);
      alert("Personel başarıyla silindi!");
      fetchEmployees();
    } catch (err) {
      console.error("Personel Silme Hatası:", err.response?.data || err);

      if (err.response?.status === 404) {
        alert("Silme isteği adrese ulaşamadı (404). Lütfen axiosInstance içindeki baseURL adresini kontrol edin.");
      } else {
        const errorMsg = err.response?.data?.message || err.response?.data || "Personel silinemedi! Bu personele bağlı zimmet kaydı olabilir.";
        alert(typeof errorMsg === 'string' ? errorMsg : "Silme işlemi başarısız!");
      }
    }
  };

  // 🎯 5. Düzenle Butonuna Basıldığında Formu Doldur
  const handleEditClick = (item) => {
    setEditingEmployee(item);
    
    // Sicil No
    setEditRegistrationNumber(item.registrationNumber || item.RegistrationNumber || '');

    // Ad - Soyad Ayırma Mantığı
    let fn = item.firstName || item.FirstName || '';
    let ln = item.lastName || item.LastName || '';

    if (!fn && (item.fullName || item.FullName)) {
      const parts = (item.fullName || item.FullName).trim().split(' ');
      ln = parts.pop() || '';
      fn = parts.join(' ');
    }

    setEditFirstName(fn);
    setEditLastName(ln);
    setEditEmail(item.email || item.Email || '');

    // Departman ID Eşleme
    const currentDeptId = item.departmentId || item.DepartmentId;
    if (currentDeptId) {
      setEditDepartmentId(currentDeptId);
    } else {
      // Departman adına göre bulma garantisi
      const deptName = item.departmentName || item.DepartmentName;
      const found = departments.find(d => (d.name || d.Name) === deptName);
      setEditDepartmentId(found ? (found.id || found.Id) : '');
    }
  };

  // 🎯 6. Personel Güncelle (PUT)
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editRegistrationNumber.trim() || !editFirstName.trim() || !editLastName.trim() || !editEmail.trim()) {
      alert("Lütfen gerekli alanları doldurun!");
      return;
    }

    setUpdateLoading(true);

    const empId = editingEmployee.id || editingEmployee.Id;

    const payload = {
      id: empId,
      Id: empId,
      registrationNumber: editRegistrationNumber.trim(),
      RegistrationNumber: editRegistrationNumber.trim(),
      firstName: editFirstName.trim(),
      lastName: editLastName.trim(),
      FirstName: editFirstName.trim(),
      LastName: editLastName.trim(),
      email: editEmail.trim(),
      Email: editEmail.trim(),
      departmentId: editDepartmentId ? Number(editDepartmentId) : null,
      DepartmentId: editDepartmentId ? Number(editDepartmentId) : null
    };

    try {
      await axiosInstance.put(`/Employees/${empId}`, payload);
      alert("Personel bilgileri güncellendi! 🎉");
      setEditingEmployee(null); // Modal'ı kapat
      fetchEmployees(); // Listeyi yenile
    } catch (err) {
      console.error("Personel Güncelleme Hatası:", err.response?.data || err);
      alert("Personel güncellenirken hata oluştu!");
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff', position: 'relative' }}>
      <h2>👥 Personel Yönetimi</h2>

      {/* 🛑 Personel Ekle Formu (Sadece Admin Görebilir) */}
      {userRole === 'Admin' && (
        <form onSubmit={handleCreate} style={{ marginBottom: '30px', display: 'flex', gap: '10px', backgroundColor: '#18181b', padding: '20px', borderRadius: '8px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Sicil No *" 
            value={registrationNumber} 
            onChange={(e) => setRegistrationNumber(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1', minWidth: '120px' }}
          />

          <input 
            type="text" 
            placeholder="Ad *" 
            value={firstName} 
            onChange={(e) => setFirstName(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1', minWidth: '130px' }}
          />

          <input 
            type="text" 
            placeholder="Soyad *" 
            value={lastName} 
            onChange={(e) => setLastName(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1', minWidth: '130px' }}
          />

          <input 
            type="email" 
            placeholder="E-posta *" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1.5', minWidth: '180px' }}
          />

          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1', minWidth: '150px' }}
          >
            <option value="">Departman Seçiniz</option>
            {departments.map((d) => (
              <option key={d.id || d.Id} value={d.id || d.Id}>
                {d.name || d.Name}
              </option>
            ))}
          </select>

          <button 
            type="submit" 
            disabled={loading}
            style={{ padding: '10px 20px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {loading ? 'Ekleniyor...' : '➕ Ekle'}
          </button>
        </form>
      )}

      {/* Personel Tablosu */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
        <thead>
          <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
            {/* 🛑 ID Sütunu Yalnızca Admin'e Görünür */}
            {userRole === 'Admin' && <th style={{ padding: '12px' }}>ID</th>}
            <th style={{ padding: '12px' }}>Sicil No</th>
            <th style={{ padding: '12px' }}>Ad Soyad</th>
            <th style={{ padding: '12px' }}>E-Posta</th>
            <th style={{ padding: '12px' }}>Departman</th>
            {/* 🛑 İşlemler Sütunu Yalnızca Admin'e Görünür */}
            {userRole === 'Admin' && <th style={{ padding: '12px' }}>İşlemler</th>}
          </tr>
        </thead>
        <tbody>
          {employees.length === 0 ? (
            <tr>
              <td colSpan={userRole === 'Admin' ? 6 : 4} style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                Henüz kayıtlı personel bulunmuyor.
              </td>
            </tr>
          ) : (
            employees.map((item) => (
              <tr key={item.id || item.Id} style={{ borderBottom: '1px solid #3f3f46' }}>
                {/* 🛑 ID Değeri Yalnızca Admin'e Görünür */}
                {userRole === 'Admin' && <td style={{ padding: '12px' }}>{item.id || item.Id}</td>}
                <td style={{ padding: '12px' }}>{item.registrationNumber || item.RegistrationNumber || '-'}</td>
                <td style={{ padding: '12px' }}>{item.fullName || item.FullName || `${item.firstName || ''} ${item.lastName || ''}`}</td>
                <td style={{ padding: '12px' }}>{item.email || item.Email || '-'}</td>
                <td style={{ padding: '12px' }}>{item.departmentName || item.DepartmentName || '-'}</td>
                
                {/* 🛑 Güncelle ve Sil Butonları Yalnızca Admin'e Görünür */}
                {userRole === 'Admin' && (
                  <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                    {/* 🎯 GÜNCELLE BUTONU */}
                    <button
                      onClick={() => handleEditClick(item)}
                      style={{ padding: '6px 12px', backgroundColor: '#eab308', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Güncelle
                    </button>

                    {/* SİL BUTONU */}
                    <button
                      onClick={() => handleDelete(item.id || item.Id)}
                      style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Sil
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* 🎯 GÜNCELLEME MODAL (POP-UP - Sadece Admin Görebilir) */}
      {userRole === 'Admin' && editingEmployee && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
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
              ✏️ Personel Güncelle (#{editingEmployee.id || editingEmployee.Id})
            </h3>

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Sicil No</label>
                <input
                  type="text"
                  value={editRegistrationNumber}
                  onChange={(e) => setEditRegistrationNumber(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Ad</label>
                  <input
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Soyad</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>E-Posta</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Departman</label>
                <select
                  value={editDepartmentId}
                  onChange={(e) => setEditDepartmentId(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                >
                  <option value="">Departman Seçiniz</option>
                  {departments.map((d) => (
                    <option key={d.id || d.Id} value={d.id || d.Id}>
                      {d.name || d.Name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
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