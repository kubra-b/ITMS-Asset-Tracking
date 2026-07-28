import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import AssetList from './components/AssetList.jsx';
import DepartmentList from './components/DepartmentList.jsx';
import EmployeeList from './components/EmployeeList.jsx';
import AssignmentList from './components/AssignmentList.jsx'; // 1. Import eklendi

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('assets'); // 'assets', 'departments', 'employees', 'assignments'

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!token ? <Login setToken={setToken} /> : <Navigate to="/dashboard" />} 
        />

        <Route 
          path="/register" 
          element={!token ? <Register /> : <Navigate to="/dashboard" />} 
        />

        <Route 
          path="/dashboard" 
          element={
            token ? (
              <div style={{ backgroundColor: '#09090b', minHeight: '100vh' }}>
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
                    {/* 2. Zimmet Modülü Butonu */}
                    <button 
                      onClick={() => setActiveTab('assignments')}
                      style={{ padding: '8px 16px', backgroundColor: activeTab === 'assignments' ? '#2563eb' : 'transparent', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      📋 Zimmetler
                    </button>
                  </div>

                  <button 
                    onClick={handleLogout} 
                    style={{ padding: '8px 16px', backgroundColor: '#e63946', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', minWidth: '100px', whiteSpace: 'nowrap' }}
                  >
                    Çıkış Yap
                  </button>
                </div>

                {/* İçerik */}
                {activeTab === 'assets' && <AssetList />}
                {activeTab === 'departments' && <DepartmentList />}
                {activeTab === 'employees' && <EmployeeList />}
                {activeTab === 'assignments' && <AssignmentList />}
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