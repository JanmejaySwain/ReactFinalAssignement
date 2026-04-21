import React from 'react';
import './Modals.css';

const LogoutModal = ({ onConfirm, onCancel }) => {
    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
                <div className="logout-confirm-text">
                    Are you sure want to Logout?
                </div>

                <div className="modal-actions center">
                    <button className="btn-maroon" onClick={onConfirm}>YES</button>
                    <button className="btn-outline" onClick={onCancel}>NO</button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
