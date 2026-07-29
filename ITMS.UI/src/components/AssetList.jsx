import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance'; // Axios konfigürasyonunuz

export default function AssetList() {
  const [assets, setAssets] = useState([]);
  const [name, setName] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [model, setModel] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Varlıkları Backend'den Çekme
 const fetchAssets = async () => {
  try {
    const response = await axiosInstance.get('/Assets');
    console.log("=== BACKEND'DEN GELEN VARLIK LİSTESİ ===");
    console.log(response.data); // 👈 Konsola yazdırıyoruz
    setAssets(response.data || []);
  } catch (err) {
    console.error("Varlıklar çekilirken hata oluştu:", err);
  }
};

  useEffect(() => {
    fetchAssets();
  }, []);

  // 2. Yeni Varlık Ekleme
  const handleCreate = async (e) => {
    e.preventDefault();
    console.log("Ekle butonuna basıldı! Gönderilen veri:", { name, serialNumber, model });

    if (!name.trim()) {
      alert("Lütfen bir varlık adı/etiketi girin!");
      return;
    }

    setLoading(true);

    try {
      const payload = {
  assetTag: name,           // Varlık Adı / Etiketi
  categoryId: 1,            // Zorunlu Kategori ID
  brandId: 1,               // Zorunlu Marka ID
  modelId: 1,               // 🔑 ZORUNLU MODEL ID (ModelId zorunlu olduğu için eklendi)
  serialNumber: serialNumber || '',
  model: model || '',       // Metin olarak model adı
  cost: 0,
  purchaseDate: new Date().toISOString()
};

      console.log("API'ye istek atılıyor...", payload);
      const res = await axiosInstance.post('/Assets', payload);
      console.log("API Yanıtı:", res.data);

      alert("Varlık başarıyla eklendi!");
      
      // Formu temizle ve listeyi yenile
      setName('');
      setSerialNumber('');
      setModel('');
      fetchAssets();
    } catch (err) {
      console.error("Varlık Ekleme Hatası Detayı:", err.response?.data || err);
      const serverMessage = err.response?.data?.message 
        || err.response?.data?.title 
        || "Varlık eklenirken bir hata oluştu!";
      alert(`Hata: ${serverMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '30px', color: '#fff' }}>
      <h2>💻 Varlık (Demirbaş) Yönetimi</h2>

      {/* Varlık Ekleme Formu */}
      <form onSubmit={handleCreate} style={{ marginBottom: '30px', display: 'flex', gap: '10px', flexWrap: 'wrap', backgroundColor: '#18181b', padding: '20px', borderRadius: '8px' }}>
        <input 
          type="text" 
          placeholder="Varlık Adı / Etiketi (Örn: Laptop Dell)" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1' }}
        />
        <input 
          type="text" 
          placeholder="Seri No" 
          value={serialNumber} 
          onChange={(e) => setSerialNumber(e.target.value)} 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1' }}
        />
        <input 
          type="text" 
          placeholder="Model" 
          value={model} 
          onChange={(e) => setModel(e.target.value)} 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#27272a', color: '#fff', flex: '1' }}
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {loading ? 'Ekleniyor...' : '➕ Varlık Ekle'}
        </button>
      </form>

      {/* Varlık Listesi Tablosu */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#18181b', borderRadius: '8px', overflow: 'hidden' }}>
        <thead>
          <tr style={{ backgroundColor: '#27272a', borderBottom: '1px solid #3f3f46' }}>
            <th style={{ padding: '12px 15px' }}>ID</th>
            <th style={{ padding: '12px 15px' }}>Varlık Etiketi</th>
            <th style={{ padding: '12px 15px' }}>Seri No</th>
            <th style={{ padding: '12px 15px' }}>Model</th>
          </tr>
        </thead>
        <tbody>
          {assets && assets.length > 0 ? (
            assets.map((asset) => (
              <tr key={asset.id || asset.Id} style={{ borderBottom: '1px solid #27272a' }}>
                <td style={{ padding: '12px 15px' }}>{asset.id || asset.Id}</td>
                <td style={{ padding: '12px 15px' }}>{asset.assetTag || asset.AssetTag || asset.name}</td>
                <td style={{ padding: '12px 15px' }}>{asset.serialNumber || asset.SerialNumber || '-'}</td>
                <td style={{ padding: '12px 15px' }}>
  {asset.modelName || 
   asset.ModelName || 
   (typeof asset.model === 'object' ? asset.model?.name || asset.model?.Name : asset.model) || 
   asset.Model || 
   '-'}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#a1a1aa' }}>Henüz kayıtlı varlık bulunamadı.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}