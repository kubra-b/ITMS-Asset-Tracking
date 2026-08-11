import React, { useEffect, useState } from 'react';
import { getAssets, createAsset, deleteAsset, updateAsset } from '../api/assetService';

function AssetList({ userRole = 'Admin' }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Yeni Ekleme Form State'leri
  const [assetTag, setAssetTag] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [modelName, setModelName] = useState('');

  // 🎯 GÜNCELLEME STATE'LERİ
  const [editingAsset, setEditingAsset] = useState(null); // Düzenlenen öge
  const [editAssetTag, setEditAssetTag] = useState('');
  const [editSerialNumber, setEditSerialNumber] = useState('');
  const [editModelName, setEditModelName] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await getAssets();
      setAssets(data || []);
    } catch (err) {
      setError('Varlıklar yüklenirken hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ➕ Yeni Varlık Ekleme
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!modelName.trim()) {
      alert("Lütfen bir model adı giriniz!");
      return;
    }

    try {
      const payload = {
        assetTag: assetTag.trim(),
        serialNumber: serialNumber.trim(),
        modelName: modelName.trim(),
        categoryId: 1,
        brandId: 1
      };

      await createAsset(payload);
      alert('Demirbaş başarıyla kaydedildi.');

      setAssetTag('');
      setSerialNumber('');
      setModelName('');
      fetchAssets();
    } catch (err) {
      console.error("Ekleme hatası:", err);
      alert('Varlık eklenirken bir hata oluştu.');
    }
  };

  // 🗑️ Varlık Silme
  const handleDelete = async (id) => {
    if (window.confirm('Bu demirbaşı silmek istediğinize emin misiniz?')) {
      try {
        await deleteAsset(id);
        alert('Demirbaş başarıyla silindi.');
        fetchAssets();
      } catch (err) {
        console.error("Silme hatası:", err);
        alert('Demirbaş silinirken bir hata oluştu.');
      }
    }
  };

  // ✏️ Düzenle Butonuna Basıldığında Modal Aç
  const handleEditClick = (item) => {
    setEditingAsset(item);
    setEditAssetTag(item.assetTag || item.name || '');
    setEditSerialNumber(item.serialNumber || '');
    setEditModelName(item.modelName || item.model || '');
  };

  // 💾 Güncellemeyi Kaydet
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        id: editingAsset.id,
        assetTag: editAssetTag.trim(),
        serialNumber: editSerialNumber.trim(),
        modelName: editModelName.trim(),
        categoryId: editingAsset.categoryId || 1,
        brandId: editingAsset.brandId || 1
      };

      await updateAsset(editingAsset.id, payload);
      alert('Demirbaş başarıyla güncellendi.');
      
      setEditingAsset(null); // Modal'ı kapat
      fetchAssets(); // Listeyi yenile
    } catch (err) {
      console.error("Güncelleme hatası:", err);
      alert('Demirbaş güncellenirken bir hata oluştu.');
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial', position: 'relative' }}>
      <h2>💻 Varlık (Demirbaş) Yönetimi</h2>

      {/* 🛑 Ekleme Formu (Sadece Admin Görebilir) */}
      {userRole === 'Admin' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
          <input
            type="text"
            placeholder="Varlık Adı / Etiketi (Örn: Laptop v1)"
            value={assetTag}
            onChange={(e) => setAssetTag(e.target.value)}
            required
            style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
          />
          <input
            type="text"
            placeholder="Seri No"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            required
            style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
          />
          <input
            type="text"
            placeholder="Model Giriniz (Örn: ThinkPad X1)"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            required
            style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
          />
          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Varlık Ekle
          </button>
        </form>
      )}

      {/* Varlık Listesi Tablosu */}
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
              <th style={{ padding: '12px' }}>Varlık Etiketi</th>
              <th style={{ padding: '12px' }}>Seri No</th>
              <th style={{ padding: '12px' }}>Model</th>
              {/* 🛑 İşlemler Sütunu Yalnızca Admin'e Görünür */}
              {userRole === 'Admin' && <th style={{ padding: '12px' }}>İşlemler</th>}
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 ? (
              <tr>
                <td colSpan={userRole === 'Admin' ? 5 : 3} style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  Henüz kayıtlı varlık bulunmuyor.
                </td>
              </tr>
            ) : (
              assets.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  {/* 🛑 ID Değeri Yalnızca Admin'e Görünür */}
                  {userRole === 'Admin' && <td style={{ padding: '12px' }}>{item.id}</td>}
                  <td style={{ padding: '12px' }}>{item.assetTag || item.name || '-'}</td>
                  <td style={{ padding: '12px' }}>{item.serialNumber || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    {item.modelName || item.modelName === '' ? (item.modelName || '-') : (item.model || '-')}
                  </td>
                  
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
                        onClick={() => handleDelete(item.id)}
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
      )}

      {/* 🎯 DÜZENLEME MODALI (Sadece Admin Görebilir) */}
      {userRole === 'Admin' && editingAsset && (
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
            width: '400px',
            border: '1px solid #3f3f46',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#f4f4f5' }}>
              ✏️ Varlık Güncelle (#{editingAsset.id})
            </h3>
            
            <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Varlık Etiketi / Adı</label>
                <input
                  type="text"
                  value={editAssetTag}
                  onChange={(e) => setEditAssetTag(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Seri No</label>
                <input
                  type="text"
                  value={editSerialNumber}
                  onChange={(e) => setEditSerialNumber(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#a1a1aa' }}>Model</label>
                <input
                  type="text"
                  value={editModelName}
                  onChange={(e) => setEditModelName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingAsset(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#52525b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', backgroundColor: '#eab308', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssetList;