import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './Modals.css';

const ChangePasswordModal = ({ onCancel, onVerify, error: apiError }) => {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [errors, setErrors] = useState({
        old: '',
        new: '',
        confirm: ''
    });

    const validationMsg = "Password must be at least 8 characters long. Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.";

    const validatePassword = (password) => {
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return regex.test(password);
    };

    const handlePasswordChange = (type, value) => {
        if (type === 'old') setOldPassword(value);
        if (type === 'new') setNewPassword(value);
        if (type === 'confirm') setConfirmPassword(value);

        if (value && !validatePassword(value)) {
            setErrors(prev => ({ ...prev, [type]: validationMsg }));
        } else {
            setErrors(prev => ({ ...prev, [type]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setErrors(prev => ({ ...prev, confirm: 'Passwords do not match' }));
            return;
        }
        if (!validatePassword(oldPassword) || !validatePassword(newPassword)) {
            return;
        }
        onVerify(oldPassword, newPassword, confirmPassword);
    };

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal-title" style={{ textAlign: 'center' }}>Change Password</h2>
                <p className="modal-subtitle" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    Enter your old password and new password
                </p>

                <form onSubmit={handleSubmit} className="cbc-modal-form">
                    {/* Old Password */}
                    <div className={`input-group ${errors.old ? 'error' : ''}`}>
                        <div className="password-input-wrapper">
                            <input
                                type={showOld ? "text" : "password"}
                                value={oldPassword}
                                onChange={(e) => handlePasswordChange('old', e.target.value)}
                                placeholder="Old Password*"
                                required
                            />
                            <button type="button" className="password-toggle" onClick={() => setShowOld(!showOld)}>
                                {showOld ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.old && <div className="field-error-text">{errors.old}</div>}
                    </div>

                    {/* New Password */}
                    <div className={`input-group ${errors.new ? 'error' : ''}`}>
                        <div className="password-input-wrapper">
                            <input
                                type={showNew ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => handlePasswordChange('new', e.target.value)}
                                placeholder="New Password*"
                                required
                            />
                            <button type="button" className="password-toggle" onClick={() => setShowNew(!showNew)}>
                                {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.new && <div className="field-error-text">{errors.new}</div>}
                    </div>

                    {/* Confirm Password */}
                    <div className={`input-group ${errors.confirm ? 'error' : ''}`}>
                        <div className="password-input-wrapper">
                            <input
                                type={showConfirm ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => handlePasswordChange('confirm', e.target.value)}
                                placeholder="Confirm Password*"
                                required
                            />
                            <button type="button" className="password-toggle" onClick={() => setShowConfirm(!showConfirm)}>
                                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.confirm && <div className="field-error-text">{errors.confirm}</div>}
                    </div>

                    {apiError && (
                        <div className="error-message" style={{ color: '#8D0A0A', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                            {apiError}
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>
                        <button type="submit" className="btn-maroon">Verify Otp</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordModal;
