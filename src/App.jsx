import React, { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import ForgotPassword from './pages/ForgotPassword';
import VerifyOTP from './pages/VerifyOTP';
import PasswordResetSuccess from './pages/PasswordResetSuccess';
import Dashboard from './pages/Dashboard';
import Loader from './components/Loader';
import SuccessModal from './components/SuccessModal';
import { 
  encryptData, 
  login, 
  decryptData, 
  fetchDashboardData, 
  sendForgotPasswordOTP, 
  verifyForgotPasswordOTP 
} from './services/authService';

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [userData, setUserData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authView, setAuthView] = useState('login'); // login, forgot, otp, success
  const [tempUsername, setTempUsername] = useState('');

  const resetFlow = () => {
    setAuthView('login');
    setTempUsername('');
  };

  const handleForgotPassword = () => setAuthView('forgot');

  const handleSendOTP = async (username) => {
    setIsLoading(true);
    try {
      const response = await sendForgotPasswordOTP(username);
      if (response.status === 'SUCCESS' || response.statusCode === 0) {
        setTempUsername(username);
        setAuthView('otp');
        toast.success(response.statusDesc || 'OTP sent successfully!', {
          duration: 6000,
          position: 'top-right',
          style: {
            background: '#039855',
            color: '#fff',
            borderRadius: '8px',
            padding: '12px 24px',
            maxWidth: '400px'
          }
        });
      } else {
        toast.error(response.statusDesc || 'Failed to send OTP.');
      }
    } catch (error) {
      toast.error('Error sending OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    setIsLoading(true);
    try {
      const response = await verifyForgotPasswordOTP(tempUsername, otp);
      // Assuming success if statusCode is 0 or status is SUCCESS
      if (response.statusCode === 0 || response.status === 'SUCCESS') {
        setAuthView('success');
      } else {
        toast.error(response.statusDesc || 'Invalid OTP.');
      }
    } catch (error) {
      toast.error('Error verifying OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserData(null);
    setDashboardData(null);
    toast('You have logged out successfully', {
      icon: 'ℹ️',
    });
  };

  const handleLogin = async (username, password) => {
    setIsLoading(true);
    try {
      // 1. Encrypt payload
      const payload = {
        grant_type: "password",
        username,
        password
      };
      const encryptedReq = await encryptData(payload);

      // 2. Login API
      const loginResponse = await login(encryptedReq);
      console.log('Login Raw Response:', loginResponse);

      // Check for specific failure status from server
      if (loginResponse.status === 'FAILED' || loginResponse.statusCode === -1) {
        setIsLoading(false);
        toast.error(loginResponse.message || 'Login Failed', {
          position: 'top-right',
          duration: 4000
        });
        return;
      }

      // 3. Decrypt response
      if (!loginResponse.ResponseData) {
        throw new Error('No response data received from server');
      }
      
      const decryptedUser = await decryptData(loginResponse.ResponseData);
      console.log('Login Decrypted Response:', decryptedUser);
      
      setUserData(decryptedUser);
      setIsLoading(false);

      // 4. Show success notifications
      toast.success('Login Successful!!', {
        position: 'top-right',
        style: {
          background: '#039855',
          color: '#fff',
          borderRadius: '8px',
          padding: '12px 24px',
          fontWeight: '500'
        },
        iconTheme: {
          primary: '#fff',
          secondary: '#039855',
        },
      });

      setShowModal(true);
    } catch (error) {
      setIsLoading(false);
      console.error('Login Error:', error);
      
      // Prioritize the error message from the server response
      const serverMessage = error?.response?.data?.message || error?.message;
      const errorMsg = serverMessage || (typeof error === 'string' ? error : 'Login Failed. Please check your credentials.');
      
      toast.error(errorMsg, {
        position: 'top-right',
        duration: 5000
      });
    }
  };

  const handleModalOk = async () => {
    setShowModal(false);
    setIsLoading(true);
    try {
      // Fetch dashboard data as requested in flow
      if (userData && userData.access_token) {
        const dashboard = await fetchDashboardData(userData.access_token);
        setDashboardData(dashboard);
        setIsLoggedIn(true);
        setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error fetching dashboard:', error);
      toast.error('Failed to load dashboard data.');
    }
  };

  const handleModalNo = () => {
    setShowModal(false);
    handleLogout();
  };

  return (
    <div className="App">
      <Toaster />
      
      {isLoading && <Loader />}
      
      {isLoggedIn ? (
        <Dashboard 
          userData={userData} 
          dashboardData={dashboardData} 
          onLogout={handleLogout} 
        />
      ) : showModal ? (
        <SuccessModal onOk={handleModalOk} onNo={handleModalNo} />
      ) : (
        <>
          {authView === 'login' && (
            <LoginPage 
              onLogin={handleLogin} 
              onForgotPassword={handleForgotPassword} 
            />
          )}
          
          {authView === 'forgot' && (
            <ForgotPassword 
              onSendOTP={handleSendOTP} 
              onBack={resetFlow} 
            />
          )}
          
          {authView === 'otp' && (
            <VerifyOTP 
              username={tempUsername} 
              onVerify={handleVerifyOTP} 
              onBack={() => setAuthView('forgot')} 
            />
          )}
          
          {authView === 'success' && (
            <PasswordResetSuccess 
              onLogin={resetFlow} 
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
