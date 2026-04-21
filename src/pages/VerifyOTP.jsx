import React, { useState, useEffect, useRef } from 'react';
import logo from '../assets/logo.png';
import watermark from '../assets/nsdl_watermark.png';
import './LoginPage.css';

const VerifyOTP = ({ username, onVerify, onBack }) => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(55);
    const inputRefs = useRef([]);
    const logoPath = "/src/assets/logo.png";

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);

        // Move to next input if value entered
        if (value && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Move to previous input on backspace if current is empty
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onVerify(otp.join(''));
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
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
                    <h2 className="welcome-title">Verify OTP</h2>
                    <p className="welcome-subtitle">The OTP was sent to the following recipient</p>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="otp-input-container" style={{ display: 'flex', gap: '12px', marginBottom: '1.5rem' }}>
                            {otp.map((data, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    maxLength="1"
                                    ref={(el) => (inputRefs.current[index] = el)}
                                    value={data}
                                    onChange={(e) => handleChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    style={{ 
                                        width: '45px', 
                                        height: '45px', 
                                        textAlign: 'center', 
                                        fontSize: '1.25rem', 
                                        fontWeight: '600',
                                        border: '1px solid #D0D5DD',
                                        borderRadius: '8px',
                                        background: '#F9FAFB'
                                    }}
                                />
                            ))}
                        </div>

                        <div className="go-back-otp" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: '#475467' }}>
                            Go to previous page <span onClick={onBack} style={{ color: '#8D0A0A', fontWeight: '600', cursor: 'pointer' }}>Click Here</span>
                        </div>

                        <button type="submit" className="login-btn">Verify</button>
                        
                        <div className="resend-timer" style={{ textAlign: 'center', marginTop: '1.5rem', color: '#475467', fontSize: '0.9rem' }}>
                            Resend OTP in <span style={{ fontWeight: '600' }}>{formatTime(timer)}</span>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VerifyOTP;
