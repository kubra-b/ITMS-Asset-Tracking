import React, { useEffect, useState } from 'react';
import { getAssets, createAsset, deleteAsset } from '../api/assetService';

function AssetList() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State'leri
  const [assetTag, setAssetTag] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [modelName, setModelName] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await getAssets();
      console.log("=== BACKEND'DEN GELEN VARLIK LİSTESİ ===", data);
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

    // Model boşsa gönderme
    if (!modelName.trim()) {
      alert("Lütfen bir model adı giriniz!");
      return;
    }

    try {
      // 🎯 Sadece yazılan metni gönderiyoruz! Sabit modelId: 1 KALDIRILDI.
      const payload = {
        assetTag: assetTag.trim(),
        serialNumber: serialNumber.trim(),
        modelName: modelName.trim(),
        categoryId: 1,
        brandId: 1
      };

      console.log("Gönderilen Yeni Payload:", payload);

      await createAsset(payload);
      alert('Demirbaş başarıyla kaydedildi.');

      // Formu temizle ve verileri yenile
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

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '80vh', fontFamily: 'Arial' }}>
      <h2>💻 Varlık (Demirbaş) Yönetimi</h2>

      {/* Ekleme Formu */}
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
        {/* 🎯 REQUIRED EKLENDİ - Doldurmadan formu gönderemezsin */}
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

      {/* Varlık Listesi Tablosu */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: '#ef4444' }}>{error}</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
              <th style={{ padding: '12px' }}>ID</th>
              <th style={{ padding: '12px' }}>Varlık Etiketi</th>
              <th style={{ padding: '12px' }}>Seri No</th>
              <th style={{ padding: '12px' }}>Model</th>
              <th style={{ padding: '12px' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>
                  Henüz kayıtlı varlık bulunmuyor.
                </td>
              </tr>
            ) : (
              assets.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  <td style={{ padding: '12px' }}>{item.id}</td>
                  <td style={{ padding: '12px' }}>{item.assetTag || item.name || '-'}</td>
                  <td style={{ padding: '12px' }}>{item.serialNumber || '-'}</td>
                  <td style={{ padding: '12px' }}>
  {item.modelName || item.modelName === '' ? (item.modelName || '-') : (item.model || '-')}
</td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => handleDelete(item.id)}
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
      )}
    </div>
  );
}

export default AssetList;