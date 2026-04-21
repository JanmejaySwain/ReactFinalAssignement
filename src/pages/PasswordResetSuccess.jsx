import React from 'react';
import logo from '../assets/logo.png';
import './PasswordResetSuccess.css';

const PasswordResetSuccess = ({ onLogin }) => {
    return (
        <div className="success-page-wrapper">
            <div className="success-card">
                <div className="success-logo-container">
                    <img src="/src/assets/logo.png" alt="NSDL Logo" className="success-logo" />
                </div>
                
                <h1 className="success-title">Verification Success!</h1>
                
                <p className="success-msg">
                    Your mobile number has been successfully verified. You'll receive your login credentials via registered Email address. The login credentials will be shared with you in your email. So keep checking your inbox.
                </p>

                <button className="login-btn" onClick={onLogin}>Login</button>
            </div>

            <footer className="success-footer">
                <a href="#">Terms and Conditions</a>
                <a href="#">Privacy Policy</a>
                <a href="#">CA Privacy Notice</a>
            </footer>
        </div>
    );
};

export default PasswordResetSuccess;
