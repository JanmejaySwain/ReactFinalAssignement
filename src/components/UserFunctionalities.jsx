import React, { useState, useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { updateFeaturesRequest } from '../services/authService';
import toast from 'react-hot-toast';
import './UserFunctionalities.css';

const ALL_FEATURES = [
    { id: "25", featureName: "DMT" },
    { id: "52", featureName: "BBPS" },
    { id: "68", featureName: "WALLETCASHOUT" },
    { id: "70", featureName: "WALLETCASHOUT_IMPS" },
    { id: "116", featureName: "CASHOUT" },
    { id: "61", featureName: "UnifiedAEPS" },
    { id: "100", featureName: "ACCOUNT_OPENING" },
    { id: "48", featureName: "MATM" },
    { id: "99", featureName: "Wallet Topup" }
];

const UserFunctionalities = ({ user, onBack, onSave, token }) => {
    const [selectedFeatures, setSelectedFeatures] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [comments, setComments] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Extract features from the correct path: productFeatureRemarks.newlyAssignedFeatures
        const currentFeatures = 
            user?.productFeatureRemarks?.newlyAssignedFeatures || 
            user['5']?.productFeatures || 
            user.productFeatures || 
            [];
        setSelectedFeatures(currentFeatures);
    }, [user]);

    const availableFeatures = ALL_FEATURES.filter(
        f => !selectedFeatures.some(sf => sf.id === f.id)
    );

    const handleSelect = (feature) => {
        setSelectedFeatures(prev => [...prev, feature]);
    };

    const handleDeselect = (feature) => {
        setSelectedFeatures(prev => prev.filter(f => f.id !== feature.id));
    };

    const handleSelectAll = () => {
        setSelectedFeatures(ALL_FEATURES);
    };

    const handleDeselectAll = () => {
        setSelectedFeatures([]);
    };

    const handleProceed = async () => {
        if (!comments.trim()) {
            toast.error('Please enter comments');
            return;
        }

        setIsSubmitting(true);
        const loadToast = toast.loading('Updating features...');

        try {
            const username = user.username || user['1']?.userName || '';
            
            // Derive role based on username
            let role = 'Agent';
            if (username.startsWith('CBCM')) {
                role = 'CBC Maker';
            } else if (username.startsWith('CBC')) {
                role = 'CBC';
            }

            const payload = {
                username: username,
                newProductFeatures: selectedFeatures,
                role: role,
                comments: comments
            };

            const response = await updateFeaturesRequest(payload, token);

            const isSuccess = response && (
                response.success === true || 
                String(response.status_code) === "200" || 
                String(response.statusCode) === "200" ||
                response.status?.toUpperCase() === 'SUCCESS'
            );

            if (isSuccess) {
                toast.success(response.message || 'Feature update request submitted successfully!', { id: loadToast });
                setShowModal(false);
                onSave(); // Trigger refresh and back in parent
            } else {
                throw new Error(response.message || 'Update failed');
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update features', { id: loadToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="functionalities-container">
            <div className="func-content">
                <button className="back-link-btn" onClick={onBack}>
                    <ArrowLeft size={18} />
                    Back
                </button>

                {/* Available Features */}
                <div className="func-section">
                    <div className="func-header">
                        <h2 className="section-title">Available Features</h2>
                        <button className="action-link-btn green" onClick={handleSelectAll}>Select All</button>
                    </div>
                    <div className="feature-grid">
                        {availableFeatures.map(f => (
                            <div key={f.id} className="feature-card">
                                <div className="feature-name-box">
                                    {f.featureName}
                                </div>
                                <button className="card-action-btn select" onClick={() => handleSelect(f)}>
                                    Select
                                </button>
                            </div>
                        ))}
                        {availableFeatures.length === 0 && <p className="empty-msg">No features available</p>}
                    </div>
                </div>

                {/* Selected Features */}
                <div className="func-section mt-40">
                    <div className="func-header">
                        <h2 className="section-title red-title">Selected Features</h2>
                        <button className="action-link-btn red" onClick={handleDeselectAll}>Deselect All</button>
                    </div>
                    <div className="feature-grid">
                        {selectedFeatures.map(f => (
                            <div key={f.id} className="feature-card">
                                <div className="feature-name-box">
                                    {f.featureName}
                                </div>
                                <button className="card-action-btn deselect" onClick={() => handleDeselect(f)}>
                                    Deselect
                                </button>
                            </div>
                        ))}
                        {selectedFeatures.length === 0 && <p className="empty-msg">No features selected</p>}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="func-footer">
                    <button className="save-btn" onClick={() => setShowModal(true)}>Save</button>
                    <button className="cancel-link-btn" onClick={onBack}>Cancel</button>
                </div>
            </div>

            {/* Comments Modal */}
            {showModal && (
                <div className="modal-backdrop">
                    <div className="request-modal">
                        <div className="modal-header-simple">
                            <h3>Update Feature Request</h3>
                            <button className="close-modal-btn" onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body-simple">
                            <textarea 
                                className="comment-textarea"
                                placeholder="Enter comments here..."
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                disabled={isSubmitting}
                            ></textarea>
                        </div>
                        <div className="modal-footer-simple">
                            <button 
                                className="proceed-btn" 
                                onClick={handleProceed}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Processing...' : 'Proceed'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserFunctionalities;
