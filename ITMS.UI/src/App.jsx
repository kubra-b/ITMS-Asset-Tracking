import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import AssetList from './components/AssetList.jsx';
import DepartmentList from './components/DepartmentList.jsx';
import EmployeeList from './components/EmployeeList.jsx';
import AssignmentList from './components/AssignmentList.jsx';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('assets');
  
  // 🔑 Giriş yapılan ASIL veritabanı rolü ('Admin' veya 'User')
  const [actualRole, setActualRole] = useState(localStorage.getItem('actualRole') || 'User'); 

  // 🎭 Ekrandaki aktif görünüm modu (Admin switcher ile değiştirirse değişir)
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'User');

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
      setActualRole(localStorage.getItem('actualRole') || 'User');
      setUserRole(localStorage.getItem('userRole') || 'User');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 🚀 Giriş başarılı olduğunda Login.jsx tarafından çağrılır
  const handleLoginSuccess = (newToken, role) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('actualRole', role);
    localStorage.setItem('userRole', role);
    
    setToken(newToken);
    setActualRole(role);
    setUserRole(role);
  };

  // 🎭 Switcher üzerinden mod değiştirme (Sadece Admin yetkisi olanlar tetikleyebilir)
  const handleRoleChange = (role) => {
    setUserRole(role);
    localStorage.setItem('userRole', role);
  };

  // 🚪 Çıkış Yapma
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('actualRole');
    localStorage.removeItem('userRole');
    setToken(null);
    setActualRole('User');
    setUserRole('User');
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!token ? <Login onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/dashboard" />} 
        />

        <Route 
          path="/register" 
          element={!token ? <Register /> : <Navigate to="/dashboard" />} 
        />

        <Route 
          path="/dashboard" 
          element={
            token ? (
              <div style={{ backgroundColor: '#09090b', minHeight: '100vh', color: '#fff' }}>
                {/* Navbar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', backgroundColor: '#18181b', color: '#fff', borderBottom: '1px solid #27272a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <h3 style={{ margin: 0, color: '#3b82f6' }}>ITMS Kontrol Paneli</h3>
                    
                    <button 
                      onClick={() => setActiveTab('assets')}
                      style={{ padding: '8px 16px', backgroundColor: activeTab === 'assets' ? '#2563eb' : 'transparent', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      💻 Varlıklar
                    </button>
                    <button 
                      onClick={() => setActiveTab('departments')}
                      style={{ padding: '8px 16px', backgroundColor: activeTab === 'departments' ? '#2563eb' : 'transparent', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      🏢 Departmanlar
                    </button>
                    <button 
                      onClick={() => setActiveTab('employees')}
                      style={{ padding: '8px 16px', backgroundColor: activeTab === 'employees' ? '#2563eb' : 'transparent', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      👥 Personeller
                    </button>
                    <button 
                      onClick={() => setActiveTab('assignments')}
                      style={{ padding: '8px 16px', backgroundColor: activeTab === 'assignments' ? '#2563eb' : 'transparent', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      📋 Zimmetler
                    </button>
                  </div>

                  {/* Sağ Taraf: Rol Switcher ve Çıkış Yap */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    
                    {/* 🛡️ Rol Değiştirme Buton Grubu - SADECE ASIL ROLÜ ADMIN OLANLAR GÖREBİLİR */}
                    {actualRole === 'Admin' && (
                      <div style={{ display: 'flex', backgroundColor: '#27272a', borderRadius: '6px', padding: '3px', border: '1px solid #3f3f46' }}>
                        <button
                          onClick={() => handleRoleChange('Admin')}
                          style={{
                            padding: '6px 12px',
                            border: 'none',
                            borderRadius: '4px',
                            backgroundColor: userRole === 'Admin' ? '#e11d48' : 'transparent',
                            color: '#fff',
                            cursor: 'pointer',
                            fontWeight: userRole === 'Admin' ? 'bold' : 'normal',
                            fontSize: '12px'
                          }}
                        >
                          👑 Admin Mode
                        </button>
                        <button
                          onClick={() => handleRoleChange('User')}
                          style={{
                            padding: '6px 12px',
                            border: 'none',
                            borderRadius: '4px',
                            backgroundColor: userRole === 'User' ? '#10b981' : 'transparent',
                            color: '#fff',
                            cursor: 'pointer',
                            fontWeight: userRole === 'User' ? 'bold' : 'normal',
                            fontSize: '12px'
                          }}
                        >
                          👁️ User (İzleyici)
                        </button>
                      </div>
                    )}

                    <button 
                      onClick={handleLogout} 
                      style={{ padding: '8px 16px', backgroundColor: '#e63946', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', minWidth: '100px', whiteSpace: 'nowrap' }}
                    >
                      Çıkış Yap
                    </button>
                  </div>
                </div>

                {/* İçerik Bileşenleri */}
                {activeTab === 'assets' && <AssetList userRole={userRole} />}
                {activeTab === 'departments' && <DepartmentList userRole={userRole} />}
                {activeTab === 'employees' && <EmployeeList userRole={userRole} />}
                {activeTab === 'assignments' && <AssignmentList userRole={userRole} />}
              </div>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />

        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;