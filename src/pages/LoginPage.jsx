import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import logo from '../assets/logo.png';
import watermark from '../assets/nsdl_watermark.png';
import './LoginPage.css';

const LoginPage = ({ onLogin, onForgotPassword }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const logoPath = "/src/assets/logo.png";

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(username, password);
    };

    return (
        <div className="login-wrapper">
            <div className="login-left">
                <div className="logo-container">
                    <img 
                        src={logoPath} 
                        alt="NSDL Payments Bank" 
                        className="main-logo-image" 
                    />
                </div>
                <div className="promo-box">
                    <div className="promo-placeholder">
                        <img src={watermark} alt="NSDL Watermark" className="watermark-image" />
                    </div>
                </div>
            </div>

            <div className="login-right">
                <div className="form-container">
                    <h2 className="welcome-title">Welcome Back!</h2>
                    <p className="welcome-subtitle">Please enter your details</p>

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

                        <div className="input-group">
                            <label htmlFor="password">Password*</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <span>Remember me</span>
                            </label>
                            <a 
                                href="#" 
                                className="forgot-password" 
                                onClick={(e) => { e.preventDefault(); onForgotPassword(); }}
                            >
                                Forgot Password?
                            </a>
                        </div>

                        <button type="submit" className="login-btn">Login</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
