import React, { useState, useEffect } from 'react';
import { ArrowLeft, X, ArrowRightCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateCBCStatus } from '../services/authService';
import nsdlLogo from '../assets/logo.png';
import '../pages/UserManagement.css';

const TABS = ['Basic Details', 'Admin Details', 'Business Details', 'Bank Details', 'PAN Details', 'Agreement Details', 'Browser Data'];

const Field = ({ label, value, isLink }) => (
    <div className="ud-field">
        <div className="ud-field-label">{label}</div>
        <div className="ud-field-value">
            {isLink && value ? (
                <a href={value} target="_blank" rel="noopener noreferrer" className="ud-link">
                    <span style={{ textDecoration: 'underline' }}>Click Here</span>
                </a>
            ) : (
                value || '-'
            )}
        </div>
    </div>
);

const UserDetails = ({ data, onBack, successMsg, isMaker, token }) => {
    const [activeTab, setActiveTab] = useState('Basic Details');
    const [showBanner, setShowBanner] = useState(!!successMsg);
    
    // Status Update Modal States
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [description, setDescription] = useState('');
    const [remarksTouched, setRemarksTouched] = useState(false);
    const [descriptionTouched, setDescriptionTouched] = useState(false);
    const [actionType, setActionType] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [showStatusSuccessModal, setShowStatusSuccessModal] = useState(false);
    const [statusUpdateMsg, setStatusUpdateMsg] = useState('');

    const handleActionClick = (type) => {
        setActionType(type);
        setShowStatusModal(false);
        setShowConfirmModal(true);
    };

    const handleConfirmUpdate = async () => {
        setIsUpdating(true);
        const rec = data?.resultObj?.data || data?.resultObj || data;
        const targetUsername = rec?.username || rec?._id;
        
        try {
            const payload = {
                status: actionType,
                remarks: {
                    comments: remarks,
                    description: description
                },
                token: token,
                username: targetUsername
            };
            
            const response = await updateCBCStatus(payload, token);
            
            if (response && response.success !== false) {
                setShowConfirmModal(false);
                setStatusUpdateMsg(response.message || 'User account status updated successfully!');
                setShowStatusSuccessModal(true);
                setRemarks('');
                setDescription('');
                setRemarksTouched(false);
                setDescriptionTouched(false);
            } else {
                toast.error(response?.message || `Failed to update status to ${actionType}.`);
            }
        } catch (error) {
            toast.error(error?.message || 'An error occurred during status update.');
        } finally {
            setIsUpdating(false);
        }
    };

    useEffect(() => {
        if (successMsg) {
            const timer = setTimeout(() => setShowBanner(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMsg]);

    if (!data) return null;

    // Based on user provided JSON: resultObj.data contains the record
    const rec = data?.resultObj?.data || data?.resultObj || data;

    const s1 = rec?.['1'] || {};
    const s2 = rec?.['2'] || {};
    const s3 = rec?.['3'] || {};
    const s4 = rec?.['4'] || {};
    const s5 = rec?.['5'] || {};

    const name = `${s1.firstName || ''} ${s1.middleName ? s1.middleName + ' ' : ''}${s1.lastName || ''}`.trim();
    const location = [s1.city, s1.district, s1.state, s1.pinCode, s1.country].filter(Boolean).join(', ');
    const status = rec?.status || '-';
    const isApproved = status === 'APPROVED';
    const isPending = status === 'PENDING';

    const statusStyle = isApproved
        ? { background: '#D1FAE5', color: '#065F46', borderRadius: 20, padding: '4px 14px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }
        : isPending
        ? { background: '#FEF3C7', color: '#92400E', borderRadius: 20, padding: '4px 14px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }
        : { background: '#FEE2E2', color: '#991B1B', borderRadius: 20, padding: '4px 14px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 };

    return (
        <div className="user-details-page">
            {/* Top Actions: Back Link & Banner */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem 0' }}>
                <div className="ud-back-link" onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, color: '#475467' }}>
                    <ArrowLeft size={16} /> Back to Report
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {showBanner && successMsg && (
                        <div className="ud-success-banner" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#065F46', color: 'white', padding: '6px 166px', borderRadius: '6px', fontSize: '0.85rem' }}>
                            <span>✓ {successMsg}</span>
                            <X size={14} style={{ cursor: 'pointer' }} onClick={() => setShowBanner(false)} />
                        </div>
                    )}
                    
                    {!isMaker && isPending && (
                        <button 
                            className="status-update-btn" 
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', color: '#991B1B', fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', fontSize: '0.9rem' }}
                            onClick={() => setShowStatusModal(true)}
                        >
                            Status Update <ArrowRightCircle size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Summary Card */}
            <div className="ud-summary-card">
                <div className="ud-summary-grid">
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Name</div>
                        <div className="ud-summary-value">{name || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">PAN</div>
                        <div className="ud-summary-value">{s5.entityPanCard || s2.pan || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Created Date</div>
                        <div className="ud-summary-value">{rec?.createdAt ? new Date(rec.createdAt).toLocaleDateString('en-CA') : '-'}</div>
                    </div>

                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Username</div>
                        <div className="ud-summary-value">{rec?.username || rec?._id || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">GST Number</div>
                        <div className="ud-summary-value">{s2.gstNumber || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Updated Date</div>
                        <div className="ud-summary-value">{rec?.updatedAt ? new Date(rec.updatedAt).toLocaleDateString('en-CA') : '-'}</div>
                    </div>

                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Location</div>
                        <div className="ud-summary-value">{location || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Mobile Number</div>
                        <div className="ud-summary-value">{s1.mobileNumber || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Status</div>
                        <div className="ud-status-cell">
                            <span style={statusStyle}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}></span>
                                {status}
                            </span>
                        </div>
                    </div>

                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Affiliation Fee</div>
                        <div className="ud-summary-value">{s5.affiliationFee || '100'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Email</div>
                        <div className="ud-summary-value">{s1.email || '-'}</div>
                    </div>
                    <div className="ud-summary-item">
                        <div className="ud-summary-label">Product Feature Update</div>
                        <div style={{ color: '#F59E0B', fontWeight: 700, fontSize: '0.8rem' }}>
                            {rec?.productFeatureUpdateReq === true ? 'TRUE' : 'FALSE'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="ud-tabs-wrap">
                <div className="ud-tabs">
                    {TABS.map(t => (
                        <button key={t} className={`ud-tab ${activeTab === t ? 'ud-tab-active' : ''}`} onClick={() => setActiveTab(t)}>
                            {t}
                        </button>
                    ))}
                </div>
                <div className="ud-tab-content">
                    {activeTab === 'Basic Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Name" value={name} />
                            <Field label="District" value={s1.district} />
                            <Field label="PIN" value={s1.pinCode} />
                            <Field label="City" value={s1.city} />
                            <Field label="State" value={s1.state} />
                            <Field label="Country" value={s1.country} />
                        </div>
                    )}
                    {activeTab === 'Admin Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Admin Name" value={s3.adminName} />
                            <Field label="Admin Email" value={s3.adminEmail} />
                            <Field label="Admin Mobile" value={s3.adminMobileNumber} />
                        </div>
                    )}
                    {activeTab === 'Business Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Company Name" value={s2.companyName} />
                            <Field label="CEO Name" value={s2.ceoName} />
                            <Field label="Business Address" value={s2.businessAddress} />
                            <Field label="Institution Type" value={s2.institutionType} />
                            <Field label="GST Number" value={s2.gstNumber} />
                            <Field label="Number of Staff" value={s2.numberOfStaff} />
                            <Field label="PAN" value={s2.pan} />
                            <Field label="Latitude" value={s2.latitude} />
                            <Field label="Longitude" value={s2.longitude} />
                        </div>
                    )}
                    {activeTab === 'Bank Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Account Number" value={s4.accountNumber} />
                            <Field label="Bank Resolution" value={s4.bankResolution} isLink />
                            <Field label="Bank Code" value={rec.bankCode || 'NSDL'} />
                        </div>
                    )}
                    {activeTab === 'PAN Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Name" value={name} />
                            <Field label="PAN" value={s2.pan || s5.entityPanCard} />
                        </div>
                    )}
                    {activeTab === 'Agreement Details' && (
                        <div className="ud-fields-grid">
                            <Field label="Affiliation Fee" value={s5.affiliationFee || '100'} />
                            <Field label="Start Date" value={s5.agreementStartDate} />
                            <Field label="End Date" value={s5.agreementEndDate} />
                            <Field label="Certificate Of Incorporation" value={s5.certificateOfIncorporationDocumentPdf} isLink />
                            <Field label="First Page Agreement" value={s5.firstAndLastPageAgreement} isLink />
                            <Field label="Terms and Conditions" value={s5.termsAndConditions} isLink />
                            <Field label="Authorized Signatory" value={s5.authorizedSignatoryKyc} isLink />
                            <Field label="Features" value={s5.productFeatures?.map(p => p.featureName).join(', ')} />
                        </div>
                    )}
                    {activeTab === 'Browser Data' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div className="ud-fields-grid" style={{ flex: 1 }}>
                                <Field label="Browser" value="Chrome" />
                                <Field label="User OS" value="Windows" />
                                <Field label="Platform" value="NA" />
                                <Field label="Browser Language" value="English" />
                                <Field label="Cookie Enable" value="NA" />
                            </div>
                            <div className="browser-icon-wrap" style={{ padding: '20px' }}>
                                <img 
                                    src="https://www.google.com/chrome/static/images/chrome-logo.svg" 
                                    alt="Chrome" 
                                    style={{ width: 120, height: 120, opacity: 0.8 }} 
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* Status Update Modal */}
            {showStatusModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="modal-content" style={{ width: '400px', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                        <div className="modal-header" style={{ padding: '12px 16px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#374151' }}>Status Update Remarks</h3>
                            <button onClick={() => setShowStatusModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={20} color="#6B7280" />
                            </button>
                        </div>
                        <div className="modal-body" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.85rem', color: '#374151', marginBottom: '6px', fontWeight: 600 }}>Remarks <span style={{color: 'red'}}>*</span></label>
                                <textarea 
                                    value={remarks} 
                                    onChange={e => setRemarks(e.target.value)} 
                                    onBlur={() => setRemarksTouched(true)}
                                    placeholder="Remarks" 
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px', height: '65px', outline: 'none', resize: 'none' }} 
                                />
                                {remarksTouched && !remarks && <span style={{ color: 'red', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: 600 }}>Field is Requierd!</span>}
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.85rem', color: '#374151', marginBottom: '6px', fontWeight: 600 }}>Description <span style={{color: 'red'}}>*</span></label>
                                <textarea 
                                    value={description} 
                                    onChange={e => setDescription(e.target.value)} 
                                    onBlur={() => setDescriptionTouched(true)}
                                    placeholder="Description" 
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px', height: '65px', outline: 'none', resize: 'none' }} 
                                />
                                {descriptionTouched && !description && <span style={{ color: 'red', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: 600 }}>Field is Requierd!</span>}
                            </div>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                                <button 
                                    disabled={!remarks || !description}
                                    onClick={() => handleActionClick('APPROVED')}
                                    style={{
                                        width: '100%', padding: '10px', borderRadius: '4px', fontWeight: 600, border: 'none', cursor: (!remarks || !description) ? 'not-allowed' : 'pointer',
                                        background: (!remarks || !description) ? '#E5B1B1' : '#991B1B', color: (!remarks || !description) ? '#374151' : 'white'
                                    }}
                                >
                                    Approve
                                </button>
                                <button 
                                    disabled={!remarks || !description}
                                    onClick={() => handleActionClick('REJECTED')}
                                    style={{ 
                                        width: '100%', padding: '10px', borderRadius: '4px', fontWeight: 600, cursor: (!remarks || !description) ? 'not-allowed' : 'pointer', 
                                        border: '1px solid #E5E7EB',
                                        background: (!remarks || !description) ? '#F9FAFB' : 'white', 
                                        color: (!remarks || !description) ? '#9CA3AF' : '#991B1B' 
                                    }}
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="modal-content" style={{ width: '380px', background: 'white', padding: '16px 24px 24px', borderRadius: '8px', textAlign: 'center', position: 'relative' }}>
                        <div style={{ position: 'absolute', right: '16px', top: '16px' }}>
                            <button onClick={() => setShowConfirmModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={20} color="#6B7280" />
                            </button>
                        </div>
                        <img src={nsdlLogo} alt="NSDL" style={{ height: '40px', marginTop: '16px', marginBottom: '24px' }} />
                        <h4 style={{ margin: '0 0 24px', color: '#1F2937', fontWeight: 700, fontSize: '1rem' }}>Are you sure want to Update the Status?</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <button 
                                onClick={handleConfirmUpdate}
                                disabled={isUpdating}
                                style={{ width: '100%', padding: '10px', borderRadius: '4px', fontWeight: 600, border: 'none', cursor: isUpdating ? 'wait' : 'pointer', background: isUpdating ? '#E5B1B1' : '#991B1B', color: 'white' }}
                            >
                                {isUpdating ? 'Updating...' : 'Yes,Update'}
                            </button>
                            <button 
                                onClick={() => setShowConfirmModal(false)}
                                disabled={isUpdating}
                                style={{ width: '100%', padding: '10px', borderRadius: '4px', fontWeight: 600, border: '1px solid #E5E7EB', cursor: isUpdating ? 'not-allowed' : 'pointer', background: '#F9FAFB', color: '#374151', opacity: isUpdating ? 0.6 : 1 }}
                            >
                                No
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Success Modal (Matched to UI) */}
            {showStatusSuccessModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div className="modal-content" style={{ width: '400px', background: 'white', padding: '32px 24px', borderRadius: '8px', textAlign: 'center', animation: 'fadeInScale 0.2s ease-out' }}>
                        <div style={{ marginBottom: '24px' }}>
                            <img src={nsdlLogo} alt="NSDL Payments Bank" style={{ height: '35px' }} />
                        </div>

                        <div style={{ padding: '20px 0', display: 'flex', justifyContent: 'center' }}>
                            <div style={{ width: '110px', height: '110px', borderRadius: '50%', background: '#f2fcf2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: '#4ada4a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg viewBox="0 0 24 24" style={{ width: '50px', height: '50px', fill: 'none', stroke: 'white', strokeWidth: '3', strokeLinecap: 'round', strokeLinejoin: 'round' }}>
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <h3 style={{ margin: '20px 0 32px', color: '#1F2937', fontWeight: 700, fontSize: '1.25rem', padding: '0 20px', lineHeight: '1.4' }}>
                            {statusUpdateMsg}
                        </h3>

                        <button 
                            onClick={onBack}
                            style={{ 
                                width: '100%', padding: '12px', borderRadius: '6px', fontWeight: 700, border: 'none', cursor: 'pointer', 
                                background: '#5bc01e', color: 'white', fontSize: '1rem' 
                            }}
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDetails;
