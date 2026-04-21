import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import logo from '../assets/logo.png';
import watermark from '../assets/nsdl_watermark.png';
import './LoginPage.css'; // Reusing layouts

const ForgotPassword = ({ onSendOTP, onBack }) => {
    const [username, setUsername] = useState('');
    const logoPath = "/src/assets/logo.png";

    const handleSubmit = (e) => {
        e.preventDefault();
        onSendOTP(username);
    };

    return (
        <div className="login-wrapper">
            <div className="login-left">
                <div className="logo-container">
                    <img src={logoPath} alt="NSDL Payments Bank" className="main-logo-image" />
                </div>
                <div className="promo-box">
                    <div className="promo-placeholder">
                        <img src={watermark} alt="NSDL Watermark" className="watermark-image" />
                    </div>
                </div>
            </div>

            <div className="login-right">
                <div className="form-container">
                    <h2 className="welcome-title">Forgot Password?</h2>
                    <p className="welcome-subtitle">
                        Put your Username and verify OTP then you will receive a new password in your inbox
                    </p>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="input-group">
                            <label htmlFor="username">Username*</label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                required
                            />
                        </div>

                        <button type="submit" className="login-btn">Send OTP</button>
                        
                        <div className="back-to-login" onClick={onBack} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', marginTop: '1.5rem', color: '#475467', fontWeight: '500' }}>
                            <ArrowLeft size={18} />
                            <span>Back to Login</span>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
