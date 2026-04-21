import React from 'react';
import './Modals.css';

const ProfileModal = ({ userData, onClose }) => {
    if (!userData) return null;

    const profile = userData?.userProfile || {};
    
    const profileData = [
        { label: 'Name', value: `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'N/A' },
        { label: 'Phone No.', value: profile.mobileNumber || 'N/A' },
        { label: 'Email ID', value: profile.email || 'N/A' },
        { label: 'Address', value: profile.address || 'N/A' },
        { label: 'State', value: profile.state || 'N/A' },
        { label: 'User ID', value: profile.userName || userData?.userName || 'N/A' },
        { label: 'Pan ID', value: profile.panCard || 'N/A' },
        { label: 'User Type', value: userData?.userType || 'N/A' },
    ];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal-title">User Profile</h2>
                <p className="modal-subtitle">View personal information</p>

                <div className="profile-grid">
                    {profileData.map((item, index) => (
                        <div key={index} className="profile-row">
                            <span className="profile-label">{item.label}</span>
                            <span className="profile-value">{item.value}</span>
                        </div>
                    ))}
                </div>

                <button className="btn-maroon" style={{ width: '100%', marginTop: '1rem' }} onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    );
};

export default ProfileModal;
