import './App.css'
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import User_auth from './components/User_auth.jsx'
import Admin_auth from './components/Admin_auth.jsx'
import User_dashboard from './components/User_dashboard'
import Explore from './components/Explore'
import Admin_Dashboard from './components/Admin_Dashboard.jsx';
import Super_admin from './components/Super_admin';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <Routes>
      <Route path="/super-admin" element={
          <ProtectedRoute requiredRole="superadmin">
            <Super_admin />
          </ProtectedRoute>}/>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/admin-auth" element={<Admin_auth />} />
      <Route path="/login" element={<Explore />} />
      <Route path="/user-auth" element={<User_auth />} />
      <Route path="/user_dashboard" element={<User_dashboard />} />
      <Route path="/admin_dashboard" element={<Admin_Dashboard />} />
      <Route path="/explore" element={<Explore />} />
    </Routes>
  )
}

export default App
