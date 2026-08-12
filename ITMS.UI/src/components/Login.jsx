import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // 🔑 Ekli
import axiosInstance from '../api/axiosInstance';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axiosInstance.post('/Auth/login', { email, password });
      
      const tokenData = response.data?.token || response.data;

      if (tokenData) {
        // 🔓 Token'ı çözüyoruz
        const decodedToken = jwtDecode(tokenData);
        
        // ASP.NET Core JWT rolünü okuyoruz
        const roleData = 
          decodedToken['role'] || 
          decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 
          'User';

        if (onLoginSuccess) {
          onLoginSuccess(tokenData, roleData);
        }

        alert(`Giriş başarılı! Rolünüz: ${roleData}`);
        navigate('/dashboard');
      } else {
        setError('Giriş başarılı fakat token alınamadı.');
      }
    } catch (err) {
      console.error('Login Hatası:', err);
      setError(err.response?.data?.message || 'Giriş başarısız. E-posta veya şifre hatalı!');
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form}>
        <h2 style={{ color: '#f4f4f5', marginBottom: '20px' }}>ITMS Giriş Yap</h2>
        {error && <p style={styles.error}>{error}</p>}
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>E-posta:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={styles.input}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Şifre:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={styles.input}
          />
        </div>

        <button type="submit" style={styles.button}>Giriş Yap</button>

        <p style={{ marginTop: '15px', color: '#a1a1aa' }}>
          Hesabın yok mu? <Link to="/register" style={{ color: '#3b82f6' }}>Kayıt Ol</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#18181b', fontFamily: 'Arial, sans-serif' },
  form: { padding: '30px', backgroundColor: '#27272a', borderRadius: '8px', width: '320px', textAlign: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.3)', border: '1px solid #3f3f46' },
  inputGroup: { marginBottom: '15px', textAlign: 'left' },
  label: { color: '#a1a1aa', fontSize: '14px', display: 'block', marginBottom: '5px' },
  input: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#fff', boxSizing: 'border-box' },
  button: { width: '100%', padding: '10px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  error: { color: '#ef4444', fontSize: '14px', marginBottom: '10px' }
};