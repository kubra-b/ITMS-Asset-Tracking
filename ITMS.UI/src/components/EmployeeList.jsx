import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance'; // axiosInstance yolunu doğru tanımladığından emin ol

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Form State'leri
  const [registrationNumber, setRegistrationNumber] = useState(''); // 🎯 Sicil No Eklendi
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Personelleri Getir
  const fetchEmployees = async () => {
    try {
      const res = await axiosInstance.get('/Employees');
      console.log("=== BACKEND'DEN GELEN PERSONEL LİSTESİ ===", res.data); // Konsoldan gelen objeleri incelemek için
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

    // Backend hem PascalCase hem camelCase kabul etsin diye esnek payload:
    const payload = {
      registrationNumber: registrationNumber.trim(),
      RegistrationNumber: registrationNumber.trim(),
      firstName: firstName,
      lastName: lastName,
      FirstName: firstName,
      LastName: lastName,
      name: `${firstName} ${lastName}`,
      email: email,
      Email: email,
      departmentId: departmentId ? Number(departmentId) : null,
      DepartmentId: departmentId ? Number(departmentId) : null
    };

    try {
      await axiosInstance.post('/Employees', payload);
      alert("Personel başarıyla eklendi! 🎉");
      setRegistrationNumber(''); // Formu Temizle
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

  return (
    <div style={{ padding: '30px', color: '#fff' }}>
      <h2>👥 Personel Yönetimi</h2>

      {/* Personel Ekle Formu */}
      <form onSubmit={handleCreate} style={{ marginBottom: '30px', display: 'flex', gap: '10px', backgroundColor: '#18181b', padding: '20px', borderRadius: '8px', flexWrap: 'wrap' }}>
        
        {/* 🎯 Sicil No Kutucuğu Eklendi */}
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

      {/* Personel Tablosu */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
        <thead>
          <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
            <th style={{ padding: '12px' }}>ID</th>
            <th style={{ padding: '12px' }}>Sicil No</th>
            <th style={{ padding: '12px' }}>Ad Soyad</th>
            <th style={{ padding: '12px' }}>E-Posta</th>
            <th style={{ padding: '12px' }}>Departman</th>
            <th style={{ padding: '12px' }}>İşlemler</th>
          </tr>
        </thead>
        <tbody>
          {employees.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                Henüz kayıtlı personel bulunmuyor.
              </td>
            </tr>
          ) : (
            employees.map((item) => (
              <tr key={item.id || item.Id} style={{ borderBottom: '1px solid #3f3f46' }}>
                <td style={{ padding: '12px' }}>{item.id || item.Id}</td>
                {/* 🎯 BİREBİR HİZALANDI: 2. Sütun Sicil No, 3. Sütun Ad Soyad */}
                <td style={{ padding: '12px' }}>{item.registrationNumber || item.RegistrationNumber || '-'}</td>
                <td style={{ padding: '12px' }}>{item.fullName || item.FullName || `${item.firstName || ''} ${item.lastName || ''}`}</td>
                <td style={{ padding: '12px' }}>{item.email || item.Email || '-'}</td>
                <td style={{ padding: '12px' }}>{item.departmentName || item.DepartmentName || '-'}</td>
                <td style={{ padding: '12px' }}>
                  <button
                    onClick={() => handleDelete(item.id || item.Id)}
                    style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Sil
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}