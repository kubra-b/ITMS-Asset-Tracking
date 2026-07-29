import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

// 🔑 1. setToken prop'unu buraya ekledik:
export default function Login({ setToken }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axiosInstance.post('/Auth/login', { email, password });
      
      // Backend'den token string mi yoksa obje içinde token mı geliyor kontrol ediyoruz
      const tokenData = response.data?.token || response.data;

      if (tokenData) {
        // LocalStorage'a kaydet
        localStorage.setItem('token', tokenData);
        
        // 🔑 2. App.jsx içindeki token state'ini güncelliyoruz:
        if (setToken) {
          setToken(tokenData);
        }

        alert('Giriş başarılı!');
        navigate('/dashboard');
      } else {
        setError('Giriş başarılı fakat token alınamadı.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız. E-posta veya şifre hatalı!');
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form}>
        <h2>ITMS Giriş Yap</h2>
        {error && <p style={styles.error}>{error}</p>}
        
        <div style={styles.inputGroup}>
          <label>E-posta:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={styles.input}
          />
        </div>

        <div style={styles.inputGroup}>
          <label>Şifre:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={styles.input}
          />
        </div>

        <button type="submit" style={styles.button}>Giriş Yap</button>

        <p style={{ marginTop: '15px' }}>
          Hesabın yok mu? <Link to="/register">Kayıt Ol</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'Arial, sans-serif' },
  form: { padding: '30px', border: '1px solid #ccc', borderRadius: '8px', width: '320px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
  inputGroup: { marginBottom: '15px', textAlign: 'left' },
  input: { width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '10px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  error: { color: 'red', fontSize: '14px' }
};