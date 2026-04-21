import React from 'react';
import './SuccessModal.css';

const SuccessModal = ({ onOk, onNo }) => {
    return (
        <div className="modal-overlay">
            <div className="modal-container">
                <div className="modal-body">
                    <p className="modal-title">Congratulations!!! Login Successfull</p>
                    <div className="modal-actions">
                        <button className="btn-ok" onClick={onOk}>OK</button>
                        <button className="btn-no" onClick={onNo}>NO</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuccessModal;
