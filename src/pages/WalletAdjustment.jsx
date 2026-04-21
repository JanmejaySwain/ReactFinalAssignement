import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { fetchWalletUserDetails, performWalletAdjustment } from '../services/authService';
import toast from 'react-hot-toast';
import logo from '../assets/nsdl-logo.png';
import './WalletAdjustment.css';

const WalletAdjustment = ({ userData: loggedInUser }) => {
    const [searchUsername, setSearchUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Adjustment Form State
    const [formData, setFormData] = useState({
        operation: '',
        amount: '',
        remark: ''
    });

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!searchUsername.trim()) {
            toast.error('Please enter username');
            return;
        }

        setIsLoading(true);
        setUserData(null);
        try {
            const response = await fetchWalletUserDetails(searchUsername, loggedInUser?.access_token);
            if (response.success && response.resultObj?.data) {
                setUserData(response.resultObj.data);
                toast.success('User details fetched successfully');
            } else {
                toast.error(response.message || 'User not found');
            }
        } catch (error) {
            toast.error('Failed to fetch user details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!formData.operation || !formData.amount || !formData.remark) {
            toast.error('Please fill all required fields');
            return;
        }
        
        setIsSaving(true);
        try {
            const username = userData.username || userData._id;
            const res = await performWalletAdjustment(
                username, 
                formData.amount, 
                formData.remark, 
                formData.operation
            );

            if (res.status === 200 || res.status === 1) {
                setShowSuccessModal(true);
            } else {
                const msg = res.message || 'Operation failed';
                toast.error(msg);
            }
        } catch (error) {
            const msg = error?.message || 'Failed to update wallet';
            toast.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setUserData(null);
        setSearchUsername('');
        setFormData({ operation: '', amount: '', remark: '' });
        setShowSuccessModal(false);
    };

    return (
        <div className="wa-container">
            <div className="wa-content">
                {/* Search Card */}
                <div className="wa-card search-card">
                    <form onSubmit={handleSearch} className="wa-search-form">
                        <div className="wa-input-group flex-1">
                            <div className="wa-floating-label">
                                <input 
                                    type="text" 
                                    className="wa-input"
                                    placeholder=" "
                                    value={searchUsername}
                                    onChange={(e) => setSearchUsername(e.target.value)}
                                    required
                                />
                                <label>User Name*</label>
                            </div>
                        </div>
                        <button type="submit" className="wa-btn-maroon wa-search-btn" disabled={isLoading}>
                            {isLoading ? 'Searching...' : 'Search'}
                        </button>
                    </form>
                </div>

                {/* Details Form Card */}
                {userData && (
                    <div className="wa-card details-card">
                        <h3 className="wa-card-title">Please Enter all the Details</h3>
                        
                        <div className="wa-form-grid">
                            <div className="wa-input-group">
                                <label className="wa-field-label">User Name*</label>
                                <input 
                                    type="text" 
                                    className="wa-input wa-input-readonly" 
                                    value={userData.username || userData._id || ''} 
                                    readOnly 
                                />
                            </div>

                            <div className="wa-input-group">
                                <label className="wa-field-label">Name</label>
                                <input 
                                    type="text" 
                                    className="wa-input wa-input-readonly" 
                                    value={`${userData['1']?.firstName || ''} ${userData['1']?.lastName || ''}`} 
                                    readOnly 
                                />
                            </div>

                            <div className="wa-input-group">
                                <label className="wa-field-label">Types of Operations*</label>
                                <select 
                                    className="wa-select"
                                    value={formData.operation}
                                    onChange={(e) => setFormData({...formData, operation: e.target.value})}
                                >
                                    <option value="">Select Operation</option>
                                    <option value="Credit">Credit</option>
                                    <option value="Debit">Debit</option>
                                </select>
                            </div>

                            <div className="wa-input-group">
                                <label className="wa-field-label">Amount*</label>
                                <input 
                                    type="number" 
                                    className="wa-input"
                                    placeholder="Enter Amount"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                />
                            </div>

                            <div className="wa-input-group">
                                <label className="wa-field-label">Wallet</label>
                                <input 
                                    type="text" 
                                    className="wa-input wa-input-readonly" 
                                    value="Wallet 2" 
                                    readOnly 
                                    disabled
                                />
                            </div>

                            <div className="wa-input-group">
                                <label className="wa-field-label">Remark*</label>
                                <input 
                                    type="text" 
                                    className="wa-input"
                                    placeholder="Enter Remark"
                                    value={formData.remark}
                                    onChange={(e) => setFormData({...formData, remark: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="wa-form-actions">
                            <button className="wa-btn-cancel" onClick={handleCancel}>Cancel</button>
                            <button className="wa-btn-maroon" onClick={handleSave} disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="wa-modal-overlay">
                    <div className="wa-success-modal">
                        <div className="wa-modal-logo">
                            <img src={logo} alt="NSDL Payments Bank" />
                        </div>
                        <div className="wa-modal-icon-wrap">
                            <div className="wa-check-circle">
                                <svg viewBox="0 0 24 24">
                                    <path d="M20 6L9 17L4 12" />
                                </svg>
                            </div>
                        </div>
                        <h4 className="wa-modal-msg">Wallet Updated Successfully!</h4>
                        <button className="wa-modal-btn" onClick={handleCancel}>Done</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WalletAdjustment;
