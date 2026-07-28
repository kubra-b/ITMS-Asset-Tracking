import React, { useEffect, useState } from 'react';
import { getAssets, createAsset, deleteAsset } from '../api/assetService';

function AssetList() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Yeni Varlık Formu State'leri
  const [name, setName] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await getAssets();
      setAssets(data);
    } catch (err) {
      setError('Varlıklar yüklenirken bir hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    if (!name || !serialNumber) return;

    try {
      await createAsset({ name, serialNumber, category });
      setName('');
      setSerialNumber('');
      setCategory('');
      fetchAssets(); // Listeyi yenile
    } catch (err) {
      alert('Varlık eklenirken hata oluştu!');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu varlığı silmek istediğinize emin misiniz?')) {
      try {
        await deleteAsset(id);
        fetchAssets();
      } catch (err) {
        alert('Silme işlemi başarısız oldu.');
      }
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff', backgroundColor: '#18181b', minHeight: '100vh', fontFamily: 'Arial' }}>
      <h2>💻 Varlık (Asset) Yönetimi</h2>

      {/* Yeni Varlık Ekleme Formu */}
      <form onSubmit={handleCreateAsset} style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#27272a', padding: '15px', borderRadius: '8px' }}>
        <input
          type="text"
          placeholder="Cihaz/Varlık Adı (Örn: Laptop)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <input
          type="text"
          placeholder="Seri Numarası"
          value={serialNumber}
          onChange={(e) => setSerialNumber(e.target.value)}
          required
          style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <input
          type="text"
          placeholder="Kategori (Örn: Elektronik)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '10px', flex: 1, borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff' }}
        />
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          + Ekle
        </button>
      </form>

      {/* Liste Tablosu */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: '#ef4444' }}>{error}</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#27272a', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#3f3f46', color: '#f4f4f5' }}>
              <th style={{ padding: '12px' }}>ID</th>
              <th style={{ padding: '12px' }}>Varlık Adı</th>
              <th style={{ padding: '12px' }}>Seri No</th>
              <th style={{ padding: '12px' }}>Kategori</th>
              <th style={{ padding: '12px' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '15px', textAlign: 'center', color: '#a1a1aa' }}>Henüz kayıtlı bir varlık bulunmuyor.</td>
              </tr>
            ) : (
              assets.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #3f3f46' }}>
                  <td style={{ padding: '12px' }}>{item.id}</td>
                  <td style={{ padding: '12px' }}>{item.name || item.assetName || item.title || '-'}</td>
                  <td style={{ padding: '12px' }}>{item.serialNumber}</td>
                  <td style={{ padding: '12px' }}>{item.category || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => handleDelete(item.id)} style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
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