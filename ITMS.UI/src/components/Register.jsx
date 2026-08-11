import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'User' // Varsayılan rol
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await axiosInstance.post('/Auth/register', formData);
      alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Kayıt sırasında bir hata oluştu.');
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleRegister} style={styles.form}>
        <h2 style={{ color: '#f4f4f5', marginBottom: '20px' }}>ITMS Kayıt Ol</h2>
        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.inputGroup}>
          <label style={styles.label}>Ad:</label>
          <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Soyad:</label>
          <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>E-posta:</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Şifre:</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} required style={styles.input} />
        </div>

        {/* Rol Seçimi */}
        <div style={styles.inputGroup}>
          <label style={styles.label}>Kullanıcı Rolü:</label>
          <select name="role" value={formData.role} onChange={handleChange} style={styles.input}>
            <option value="User">User (Kullanıcı)</option>
            <option value="Admin">Admin (Yönetici)</option>
          </select>
        </div>

        <button type="submit" style={styles.button}>Kayıt Ol</button>

        <p style={{ marginTop: '15px', color: '#a1a1aa' }}>
          Zaten hesabın var mı? <Link to="/login" style={{ color: '#3b82f6' }}>Giriş Yap</Link>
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
  button: { width: '100%', padding: '10px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  error: { color: '#ef4444', fontSize: '14px', marginBottom: '10px' }
};