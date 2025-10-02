import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute=({children,requiredRole})=>{
  const token=localStorage.getItem('token');
  const userString=localStorage.getItem('user');
  const user=userString?JSON.parse(userString):null;

  if(!token || !user){
    return <Navigate to="/login"/>;
  }

  if(requiredRole && user.role !== requiredRole) {
    return <Navigate to="/login"/>;
  }

  return children;
};

export default ProtectedRoute;