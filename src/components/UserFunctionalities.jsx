import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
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

const UserFunctionalities = ({ user, onBack, onSave }) => {
    // Initializing selected from user's current features (if any)
    const [selectedFeatures, setSelectedFeatures] = useState([]);

    useEffect(() => {
        // Extract features from API response structure (nested in '5' or directly in rec)
        const currentFeatures = user['5']?.productFeatures || user.productFeatures || [];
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
                    <button className="save-btn" onClick={() => onSave(selectedFeatures)}>Save</button>
                    <button className="cancel-link-btn" onClick={onBack}>Cancel</button>
                </div>
            </div>
        </div>
    );
};

export default UserFunctionalities;
