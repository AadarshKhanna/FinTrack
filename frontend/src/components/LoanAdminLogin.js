import { apiUrl } from '../api/config';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';


function LoanAdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(apiUrl('/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.token || !['loan_admin', 'admin'].includes(result.role)) {
        throw new Error('Invalid account or insufficient role');
      }
      localStorage.setItem('loanAdminToken', result.token);
      navigate('/loan-admin-dashboard');
    } catch {
      setErrorMessage('Invalid username, password, or role');
    }
  };

  return (
    <div className="loan-admin-login">
      <h1>Loan Admin Login</h1>
      
      <form onSubmit={handleLogin}>
        <div>
          <label>Username</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
        </div>

        <div>
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>

        {errorMessage && <p className="error-message">{errorMessage}</p>} {/* Added class for styling */}

        <div>
          <button type="submit">Login</button>
        </div>
      </form>
    </div>
  );
}

export default LoanAdminLogin;
