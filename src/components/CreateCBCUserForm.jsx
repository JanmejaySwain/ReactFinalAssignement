import React, { useState } from 'react';
import { Paperclip, ChevronDown, CheckCircle2, AlertCircle, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadFile, cbcOnboard, fetchAddressByPin } from '../services/authService';
import nsdlLogo from '../assets/logo.png';
import './CreateCBCUserForm.css';

// Optimized State Mapping Constant
const STATE_MAP = {
    "AP": "Andhra Pradesh", "AR": "Arunachal Pradesh", "AS": "Assam", "BR": "Bihar",
    "CG": "Chhattisgarh", "GA": "Goa", "GJ": "Gujarat", "HR": "Haryana",
    "HP": "Himachal Pradesh", "JK": "Jammu and Kashmir", "JH": "Jharkhand",
    "KA": "Karnataka", "KL": "Kerala", "MP": "Madhya Pradesh", "MH": "Maharashtra",
    "MN": "Manipur", "ML": "Meghalaya", "MZ": "Mizoram", "NL": "Nagaland",
    "OR": "Orissa", "OD": "Odisha", "PB": "Punjab", "RJ": "Rajasthan",
    "SK": "Sikkim", "TN": "Tamil Nadu", "TR": "Tripura", "UK": "Uttarakhand",
    "UP": "Uttar Pradesh", "WB": "West Bengal", "AN": "Andaman and Nicobar Islands",
    "CH": "Chandigarh", "DH": "Dadra and Nagar Haveli", "DD": "Daman and Diu",
    "DL": "Delhi", "LD": "Lakshadweep", "PY": "Pondicherry"
};

// Product Features Mapping with IDs
const PRODUCT_FEATURES_CONFIG = {
    "DMT": "25",
    "BBPS": "52",
    "CASHOUT": "116",
    "UnifiedAEPS": "61",
    "ACCOUNT_OPENING": "100",
    "MATM": "48"
};

const CreateCBCUserForm = ({ loggedInUserName, token }) => {
    const [formData, setFormData] = useState({
        firstName: '', middleName: '', lastName: '', ceoName: '', companyName: '', emailId: '',
        pan: '', mobileNumber: '', faxNumber: '', adminName: '', adminEmail: '', adminMobile: '',
        addressLine: '', country: 'India', pinCode: '', state: '', district: '', city: '',
        accountNumber: '', gstNumber: '', institutionType: '', stdCode: '', telNumber: '',
        affiliateFee: '', numberOfStaff: '', agreementFrom: '', agreementTo: '',
        entityPan: '', incorporationAddress: '', productFeatures: ['ACCOUNT_OPENING'],
        agreedToTerms: false,
        // Document paths returned from cloud
        doc_bankResolution: '',
        doc_signatoryKyc: '',
        doc_certIncorporation: '',
        doc_agreementFirst: '',
        doc_agreementLast: '',
        doc_businessProposal: ''
    });

    const [showProductDropdown, setShowProductDropdown] = useState(false);
    const [uploadProgress, setUploadProgress] = useState({}); // { field: percentage }
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isPinLoading, setIsPinLoading] = useState(false);
    const [errors, setErrors] = useState({}); // Field-level errors

    // PIN Auto-completion effect
    React.useEffect(() => {
        const lookupAddress = async () => {
            if (formData.pinCode.length === 6) {
                setIsPinLoading(true);
                try {
                    const data = await fetchAddressByPin(formData.pinCode);
                    if (data) {
                        const fullStateName = STATE_MAP[data.state] || data.state;
                        setFormData(prev => ({
                            ...prev,
                            state: fullStateName,
                            district: data.district || prev.district,
                            city: data.city || prev.city
                        }));
                        toast.success('Address details fetched!');
                    }
                } catch (error) {
                    console.error('Failed to fetch PIN data:', error);
                } finally {
                    setIsPinLoading(false);
                }
            }
        };
        lookupAddress();
    }, [formData.pinCode]);

    const [files, setFiles] = useState({
        bankResolution: null, signatoryKyc: null, certIncorporation: null,
        agreementFirst: null, agreementLast: null, businessProposal: null
    });


    const handleFileChange = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast.error('Please upload a PDF file only');
            return;
        }

        setFiles(prev => ({ ...prev, [field]: file }));
        setUploadProgress(prev => ({ ...prev, [field]: 0 }));

        try {
            const response = await uploadFile(file, loggedInUserName, token, (progress) => {
                setUploadProgress(prev => ({ ...prev, [field]: progress }));
            });

            console.log('UPLOAD_DEBUG_RESPONSE:', response);

            // Universal Path Detector: Look for any string that seems to be a cloud path
            // We search recursively if needed, but start with top-level fields
            const findPath = (obj) => {
                if (!obj) return null;
                if (typeof obj === 'string' && (obj.includes('/') || obj.includes('\\'))) return obj;
                if (typeof obj !== 'object') return null;

                // Priority fields
                const priority = obj.data || obj.filePath || obj.fileUrl || obj.url || obj.path || obj.ResponseData;
                if (typeof priority === 'string') return priority;

                // Recursive fallback
                for (let key in obj) {
                    const val = obj[key];
                    if (typeof val === 'string' && (val.includes('/') || val.includes('.pdf'))) return val;
                }
                return null;
            };

            const cloudPath = findPath(response);
            const signedUrl = response?.signedUrl || cloudPath; // Prioritize signedUrl as per user request
            
            // Success check: If we have a path, we usually have a success
            const status = response?.status?.toString().toUpperCase();
            const isSuccess = cloudPath || (response && (
                status === '1' || 
                status === 'SUCCESS' || 
                response.statusCode === 200
            ));

            if (isSuccess && signedUrl) {
                const docField = `doc_${field}`;
                setFormData(prev => ({ ...prev, [docField]: signedUrl }));
                toast.success(`${file.name} uploaded successfully`);
            } else {
                const errorMsg = response?.message || response?.error || 'Could not find document path in server response';
                throw new Error(errorMsg);
            }
        } catch (error) {
            console.error('File upload failed:', error);
            const displayError = error.message || 'Server connection error';
            toast.error(`${file.name}: ${displayError}`);
            setUploadProgress(prev => ({ ...prev, [field]: -1 }));
            setFiles(prev => ({ ...prev, [field]: null }));
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let cleanedValue = value;

        // "Clean-as-you-type" logic
        if (['pan', 'gstNumber', 'entityPan'].includes(name)) {
            cleanedValue = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        } else if (['mobileNumber', 'adminMobile', 'pinCode', 'telNumber', 'stdCode', 'accountNumber', 'faxNumber', 'numberOfStaff', 'affiliateFee'].includes(name)) {
            cleanedValue = value.replace(/[^0-9]/g, '');
        }

        setFormData(prev => ({
            ...prev,
            [name]: cleanedValue
        }));

        // Clear error when user corrections are seen
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        const error = validateField(name, value);
        if (error) {
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const validateField = (name, value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[6-9]\d{9}$/;
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        const pinRegex = /^\d{6}$/;

        const requiredFields = ['firstName', 'lastName', 'emailId', 'mobileNumber', 'pan', 'companyName', 'ceoName', 'gstNumber', 'accountNumber', 'adminName', 'adminEmail', 'adminMobile', 'pinCode', 'addressLine', 'district', 'state', 'agreementFrom', 'agreementTo', 'entityPan'];

        if (!value || (typeof value === 'string' && !value.trim())) {
            return requiredFields.includes(name) ? "This field is required" : null;
        }

        switch (name) {
            case 'emailId':
            case 'adminEmail':
                return emailRegex.test(value) ? null : "Invalid Email format";
            case 'mobileNumber':
            case 'adminMobile':
                return mobileRegex.test(value) ? null : "Invalid 10-digit Mobile (starts with 6-9)";
            case 'pan':
            case 'entityPan':
                return panRegex.test(value.toUpperCase()) ? null : "Invalid PAN format (e.g. ABCDE1234F)";
            case 'gstNumber':
                return gstRegex.test(value.toUpperCase()) ? null : "Invalid GST format (15 characters)";
            case 'pinCode':
                return pinRegex.test(value) ? null : "Invalid 6-digit PIN";
            case 'accountNumber':
                return value.length >= 9 ? null : "Too short (min 9 digits)";
            default:
                return null;
        }
    };

    const toggleFeature = (feature) => {
        setFormData(prev => {
            const current = prev.productFeatures;
            const updated = current.includes(feature)
                ? current.filter(f => f !== feature)
                : [...current, feature];
            return { ...prev, productFeatures: updated };
        });
    };

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[6-9]\d{9}$/;
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        const pinRegex = /^\d{6}$/;

        // Basic Info
        if (!formData.firstName.trim()) return "First Name is required";
        if (!formData.lastName.trim()) return "Last Name is required";
        if (!formData.emailId.trim() || !emailRegex.test(formData.emailId)) return "Valid Email ID is required";
        if (!formData.mobileNumber.trim() || !mobileRegex.test(formData.mobileNumber)) return "Valid 10-digit Mobile Number is required";
        if (!panRegex.test(formData.pan.toUpperCase())) return "Valid PAN is required (e.g., ABCDE1234F)";
        
        // Business Details
        if (!formData.companyName.trim()) return "Company Name is required";
        if (!formData.ceoName.trim()) return "CEO Name is required";
        if (!formData.gstNumber.trim() || !gstRegex.test(formData.gstNumber.toUpperCase())) return "Valid GST Number is required";
        if (!formData.accountNumber.trim() || formData.accountNumber.length < 9) return "Valid Account Number is required";
        
        // Admin Details
        if (!formData.adminName.trim()) return "Admin Name is required";
        if (!emailRegex.test(formData.adminEmail)) return "Valid Admin Email is required";
        if (!mobileRegex.test(formData.adminMobile)) return "Valid Admin Mobile is required";

        // Address Details
        if (!pinRegex.test(formData.pinCode)) return "Valid 6-digit PIN Code is required";
        if (!formData.addressLine.trim()) return "Business Address is required";
        if (!formData.district.trim()) return "District is required (fetch via PIN)";
        if (!formData.state.trim()) return "State is required (fetch via PIN)";

        // Agreement
        if (!formData.agreementFrom || !formData.agreementTo) return "Agreement dates are required";
        if (!panRegex.test(formData.entityPan.toUpperCase())) return "Valid Entity PAN Card is required";

        return null; // All valid
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const error = validateForm();
        if (error) {
            toast.error(error);
            return;
        }

        if (!formData.agreedToTerms) {
            toast.error('Please agree to the Terms and Conditions');
            return;
        }
        
        // Basic validation for documents
        const missingDocs = [];
        if (!formData.doc_bankResolution) missingDocs.push('Bank Resolution');
        if (!formData.doc_signatoryKyc) missingDocs.push('Authorized Signatory KYC');
        if (!formData.doc_certIncorporation) missingDocs.push('Certificate of Incorporation');
        if (!formData.doc_agreementFirst) missingDocs.push('First Page of Agreement');
        if (!formData.doc_agreementLast) missingDocs.push('Last Page of Agreement');
        if (!formData.doc_businessProposal) missingDocs.push('Business Proposal');

        if (missingDocs.length > 0) {
            toast.error(`Please upload missing documents: ${missingDocs.join(', ')}`);
            return;
        }

        setShowConfirmModal(true);
    };

    const mapFormDataToPayload = () => {
        return {
            reqType: "CREATE",
            bankCode: "NSDL",
            cbcDetails: {
                BasicInformation: {
                    firstName: formData.firstName,
                    middleName: formData.middleName,
                    lastName: formData.lastName,
                    mobileNumber: formData.mobileNumber,
                    email: formData.emailId,
                    country: formData.country,
                    state: formData.state,
                    district: formData.district,
                    city: formData.city,
                    pinCode: formData.pinCode
                },
                BusinessDetails: {
                    numberOfStaff: formData.numberOfStaff,
                    faxNumber: formData.faxNumber,
                    businessAddress: formData.addressLine,
                    ceoName: formData.ceoName,
                    companyName: formData.companyName,
                    gstNumber: formData.gstNumber,
                    institutionType: formData.institutionType,
                    pan: formData.pan,
                    latitude: "0",
                    longitude: "0"
                },
                AdminDetails: {
                    adminName: formData.adminName,
                    adminEmail: formData.adminEmail,
                    adminMobileNumber: formData.adminMobile
                },
                BankDetails: {
                    accountNumber: formData.accountNumber,
                    bankResolution: formData.doc_bankResolution
                },
                OtherDetails: {
                    affiliationFee: formData.affiliateFee,
                    telephoneNumber: `${formData.stdCode}-${formData.telNumber}`,
                    entityId: formData.pan, // Using PAN as Entity ID as placeholder
                    agreementStartDate: formData.agreementFrom,
                    agreementEndDate: formData.agreementTo,
                    entityPanCard: formData.entityPan,
                    authorizedSignatoryKyc: formData.doc_signatoryKyc,
                    certificateOfIncorporationDocumentPdf: formData.doc_certIncorporation,
                    incorporationAddress: formData.incorporationAddress,
                    firstAndLastPageAgreement: formData.doc_agreementFirst,
                    lastPageAgreement: formData.doc_agreementLast,
                    productFeatures: formData.productFeatures.map(name => ({
                        featureName: name,
                        id: PRODUCT_FEATURES_CONFIG[name]
                    })),
                    termsAndConditions: "By using our services, you confirm that you are at least 18 years old and legally capable of entering into agreements...",
                    businessProposal: formData.doc_businessProposal
                }
            }
        };
    };

    const handleFinalSubmit = async () => {
        setShowConfirmModal(false);
        setIsSubmitting(true);
        const loadToast = toast.loading('Creating CBC User...');

        try {
            const payload = mapFormDataToPayload();
            const response = await cbcOnboard(payload, token);

            // Ultimate success detector: handle string/numeric status codes and boolean success flags
            console.log('CBC_ONBOARD_DEBUG_RESPONSE:', response);
            const isSuccess = response && (
                response.success === true || 
                response.success === "true" ||
                String(response.status_code) === "200" || 
                String(response.statusCode) === "200" || 
                response.status?.toUpperCase() === 'SUCCESS'
            );

            if (isSuccess) {
                toast.success('User Created Successfully!', { id: loadToast });
                setShowSuccessModal(true);
            } else {
                throw new Error(response.message || 'Onboarding failed');
            }
        } catch (error) {
            console.error('Final submission failed:', error);
            toast.error(error.message || 'Failed to create user', { id: loadToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReset = () => {
        setFormData({
            firstName: '', middleName: '', lastName: '', ceoName: '', companyName: '', emailId: '',
            pan: '', mobileNumber: '', faxNumber: '', adminName: '', adminEmail: '', adminMobile: '',
            addressLine: '', country: 'India', pinCode: '', state: '', district: '', city: '',
            accountNumber: '', gstNumber: '', institutionType: '', stdCode: '', telNumber: '',
            affiliateFee: '', numberOfStaff: '', agreementFrom: '', agreementTo: '',
            entityPan: '', incorporationAddress: '', productFeatures: ['ACCOUNT_OPENING'],
            agreedToTerms: false,
            doc_bankResolution: '', doc_signatoryKyc: '', doc_certIncorporation: '',
            doc_agreementFirst: '', doc_agreementLast: '', doc_businessProposal: ''
        });
        setShowProductDropdown(false);
        setUploadProgress({});
        setFiles({
            bankResolution: null, signatoryKyc: null, certIncorporation: null,
            agreementFirst: null, agreementLast: null, businessProposal: null
        });
        toast.success('Form cleared');
    };

    const renderFileUpload = (label, field) => {
        const progress = uploadProgress[field];
        const isUploading = progress !== undefined && progress >= 0 && progress < 100;
        const isUploaded = formData[`doc_${field}`] !== '';
        const hasError = progress === -1;

        return (
            <div className="cbc-upload-group">
                <label className="cbc-field-label">{label}*</label>
                <div className={`cbc-upload-box ${isUploaded ? 'uploaded' : ''} ${hasError ? 'error' : ''}`}>
                    <input 
                        type="file" 
                        id={field} 
                        accept=".pdf" 
                        onChange={(e) => handleFileChange(e, field)} 
                        className="cbc-file-input"
                        disabled={isUploading}
                    />
                    <label htmlFor={field} className="cbc-upload-label">
                        {isUploaded ? (
                            <CheckCircle2 size={16} className="cbc-upload-icon success-icon" />
                        ) : hasError ? (
                            <AlertCircle size={16} className="cbc-upload-icon error-icon" />
                        ) : (
                            <Paperclip size={16} className="cbc-upload-icon" />
                        )}
                        <span>
                            {isUploading ? `Uploading ${progress}%...` : 
                             isUploaded ? `${files[field]?.name || 'File'} Uploaded Successfully` :
                             hasError ? 'Upload failed. Click to retry.' :
                             `Upload ${label} (.pdf Only)`}
                        </span>
                    </label>
                    {isUploading && (
                        <div className="cbc-upload-progress-track">
                            <div 
                                className="cbc-upload-progress-bar" 
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="create-cbc-container">
            <form onSubmit={handleSubmit} className="cbc-form">
                <div className="cbc-form-grid">
                    {/* Basic Info */}
                    <div className={`cbc-input-group ${errors.firstName ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">First Name *</label>
                        <input name="firstName" value={formData.firstName} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter First Name" required />
                        {errors.firstName && <span className="cbc-error-hint">{errors.firstName}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Middle Name</label>
                        <input name="middleName" value={formData.middleName} onChange={handleInputChange} className="cbc-input" placeholder="Enter Middle Name" />
                    </div>
                    <div className={`cbc-input-group ${errors.lastName ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Last Name *</label>
                        <input name="lastName" value={formData.lastName} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Last Name" required />
                        {errors.lastName && <span className="cbc-error-hint">{errors.lastName}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.ceoName ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">CEO Name *</label>
                        <input name="ceoName" value={formData.ceoName} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter CEO Name" required />
                        {errors.ceoName && <span className="cbc-error-hint">{errors.ceoName}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.companyName ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Company Name *</label>
                        <input name="companyName" value={formData.companyName} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Company Name" required />
                        {errors.companyName && <span className="cbc-error-hint">{errors.companyName}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.emailId ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Email ID *</label>
                        <input type="email" name="emailId" value={formData.emailId} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="example@domain.com" required />
                        {errors.emailId && <span className="cbc-error-hint">{errors.emailId}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.pan ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">PAN *</label>
                        <input name="pan" value={formData.pan} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="ABCDE1234F" maxLength="10" required />
                        {errors.pan && <span className="cbc-error-hint">{errors.pan}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.mobileNumber ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Mobile Number *</label>
                        <input type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Mobile Number" maxLength="10" required />
                        {errors.mobileNumber && <span className="cbc-error-hint">{errors.mobileNumber}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">FAX Number</label>
                        <input name="faxNumber" value={formData.faxNumber} onChange={handleInputChange} className="cbc-input" placeholder="Enter FAX Number" />
                    </div>
                    <div className={`cbc-input-group ${errors.adminName ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Admin Name *</label>
                        <input name="adminName" value={formData.adminName} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Admin Name" required />
                        {errors.adminName && <span className="cbc-error-hint">{errors.adminName}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.adminEmail ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Admin Email *</label>
                        <input type="email" name="adminEmail" value={formData.adminEmail} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="admin@domain.com" required />
                        {errors.adminEmail && <span className="cbc-error-hint">{errors.adminEmail}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.adminMobile ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Admin Mobile Number *</label>
                        <input type="tel" name="adminMobile" value={formData.adminMobile} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Admin Mobile" maxLength="10" required />
                        {errors.adminMobile && <span className="cbc-error-hint">{errors.adminMobile}</span>}
                    </div>

                    {/* Address & Business */}
                    <div className={`cbc-input-group ${errors.addressLine ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Business Address Line *</label>
                        <input name="addressLine" value={formData.addressLine} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Business Address Line" required />
                        {errors.addressLine && <span className="cbc-error-hint">{errors.addressLine}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Country *</label>
                        <input name="country" value={formData.country} className="cbc-input cbc-input-readonly" readOnly />
                    </div>
                    <div className={`cbc-input-group ${errors.pinCode ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">PIN Code *</label>
                        <div className="cbc-input-with-loader">
                            <input 
                                name="pinCode" 
                                value={formData.pinCode} 
                                onChange={handleInputChange} 
                                onBlur={handleBlur}
                                className="cbc-input" 
                                placeholder="Enter PIN" 
                                maxLength="6"
                                required 
                            />
                            {isPinLoading && <div className="cbc-input-spinner"></div>}
                        </div>
                        {errors.pinCode && <span className="cbc-error-hint">{errors.pinCode}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">State *</label>
                        <input name="state" value={formData.state} className="cbc-input cbc-input-readonly" readOnly placeholder="Fetched via PIN" />
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">District *</label>
                        <input name="district" value={formData.district} className="cbc-input cbc-input-readonly" readOnly placeholder="Fetched via PIN" />
                    </div>
                    <div className={`cbc-input-group ${errors.city ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">City *</label>
                        <input name="city" value={formData.city} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter City" required />
                        {errors.city && <span className="cbc-error-hint">{errors.city}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.accountNumber ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Account Number *</label>
                        <input name="accountNumber" value={formData.accountNumber} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="Enter Account Number" maxLength="18" required />
                        {errors.accountNumber && <span className="cbc-error-hint">{errors.accountNumber}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.gstNumber ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">GST Number *</label>
                        <input name="gstNumber" value={formData.gstNumber} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="15-character GST" maxLength="15" required />
                        {errors.gstNumber && <span className="cbc-error-hint">{errors.gstNumber}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Institution Type *</label>
                        <select name="institutionType" value={formData.institutionType} onChange={handleInputChange} className="cbc-select" required>
                            <option value="">Select Institution Type</option>
                            <option value="INDIVIDUAL">INDIVIDUAL</option>
                            <option value="NON-INDIVIDUAL">NON-INDIVIDUAL</option>
                        </select>
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Telephone Number *</label>
                        <div className="cbc-tel-group">
                            <input name="stdCode" value={formData.stdCode} onChange={handleInputChange} className="cbc-input tel-std" placeholder="STD Code" required />
                            <input name="telNumber" value={formData.telNumber} onChange={handleInputChange} className="cbc-input tel-num" placeholder="Telephone Number" required />
                        </div>
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Affiliate Fee *</label>
                        <input name="affiliateFee" value={formData.affiliateFee} onChange={handleInputChange} className="cbc-input" placeholder="Enter Affiliate Fee" required />
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Number of Staff *</label>
                        <input name="numberOfStaff" value={formData.numberOfStaff} onChange={handleInputChange} className="cbc-input" placeholder="Enter Number of Staff" required />
                    </div>

                    {/* Agreement Dates & Info */}
                    <div className={`cbc-input-group ${errors.agreementFrom ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Agreement From Date *</label>
                        <input type="date" name="agreementFrom" value={formData.agreementFrom} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" required />
                        {errors.agreementFrom && <span className="cbc-error-hint">{errors.agreementFrom}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.agreementTo ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Agreement To Date *</label>
                        <input type="date" name="agreementTo" value={formData.agreementTo} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" required />
                        {errors.agreementTo && <span className="cbc-error-hint">{errors.agreementTo}</span>}
                    </div>
                    <div className={`cbc-input-group ${errors.entityPan ? 'has-error' : ''}`}>
                        <label className="cbc-field-label">Entity PAN Card *</label>
                        <input name="entityPan" value={formData.entityPan} onChange={handleInputChange} onBlur={handleBlur} className="cbc-input" placeholder="ABCDE1234F" maxLength="10" required />
                        {errors.entityPan && <span className="cbc-error-hint">{errors.entityPan}</span>}
                    </div>
                    <div className="cbc-input-group">
                        <label className="cbc-field-label">Incorporation Address Line 1 *</label>
                        <input name="incorporationAddress" value={formData.incorporationAddress} onChange={handleInputChange} className="cbc-input" placeholder="Enter Incorporation Address Line 1" required />
                    </div>
                    <div className="cbc-input-group full-width">
                        <label className="cbc-field-label">Product Features *</label>
                        <div className="cbc-multiselect">
                            <div 
                                className="cbc-multiselect-header"
                                onClick={() => setShowProductDropdown(!showProductDropdown)}
                            >
                                <span>{formData.productFeatures.length > 0 ? formData.productFeatures.join(', ') : 'Select Product Features'}</span>
                                <ChevronDown size={18} className={`cbc-chevron ${showProductDropdown ? 'active' : ''}`} />
                            </div>
                            
                             {showProductDropdown && (
                                <div className="cbc-multiselect-list">
                                    {Object.keys(PRODUCT_FEATURES_CONFIG).map(feature => (
                                        <label key={feature} className="cbc-feature-item">
                                            <input 
                                                type="checkbox"
                                                checked={formData.productFeatures.includes(feature)}
                                                onChange={() => toggleFeature(feature)}
                                            />
                                            <span>{feature}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Documents */}
                    {renderFileUpload('Bank Resolution', 'bankResolution')}
                    {renderFileUpload('Authorized Signatory KYC', 'signatoryKyc')}
                    {renderFileUpload('Certificate of Incorporation', 'certIncorporation')}
                    {renderFileUpload('First Page of Agreement', 'agreementFirst')}
                    {renderFileUpload('Last Page of Agreement', 'agreementLast')}
                    {renderFileUpload('Business Proposal', 'businessProposal')}
                </div>

                <div className="cbc-terms">
                    <input 
                        type="checkbox" 
                        id="terms" 
                        name="agreedToTerms" 
                        checked={formData.agreedToTerms} 
                        onChange={handleInputChange} 
                        required 
                    />
                    <label htmlFor="terms">
                        By using our services, you confirm that you are at least 18 years old and legally capable of entering into agreements. You are responsible for securing your account details and for any activity under your account. Fees may apply to certain services, which will be disclosed at the time of use. Services are provided for personal, lawful purposes only. Your personal data will be handled in accordance with our Privacy Policy. We may update these terms from time to time, and your continued use of the services constitutes acceptance of any changes. We are not liable for any damages arising from the use of our services, except where required by law. We reserve the right to suspend or terminate your access if you violate these terms. These terms are governed by the laws of India.
                    </label>
                </div>

                <div className="cbc-actions">
                    <button type="submit" className="cbc-btn-maroon" disabled={isSubmitting}>
                        {isSubmitting ? 'Processing...' : 'Create'}
                    </button>
                    <button type="button" className="cbc-btn-outline" onClick={handleReset} disabled={isSubmitting}>Reset</button>
                </div>
            </form>

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="cbc-modal-overlay">
                    <div className="cbc-modal-box">
                        <div className="cbc-modal-header">
                            <h3>Are you sure you want to Create this User?</h3>
                        </div>
                        <div className="cbc-modal-body">
                            <p>Please review all the entered details carefully before confirming, as creating this user will permanently add them to the system.</p>
                        </div>
                        <div className="cbc-modal-footer">
                            <button className="cbc-modal-btn-no" onClick={() => setShowConfirmModal(false)}>NO</button>
                            <button className="cbc-modal-btn-yes" onClick={handleFinalSubmit}>Yes Create</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="cbc-modal-overlay">
                    <div className="cbc-success-modal">
                        <button className="cbc-success-close" onClick={() => setShowSuccessModal(false)}>
                            <X size={20} />
                        </button>
                        <div className="cbc-success-header">
                            <img src={nsdlLogo} alt="NSDL Payments Bank" className="cbc-success-logo" />
                        </div>
                        <div className="cbc-success-body">
                            <div className="cbc-success-icon-wrap">
                                <div className="cbc-success-circle">
                                    <Check className="cbc-check-icon" size={48} strokeWidth={3} />
                                </div>
                            </div>
                            <h2 className="cbc-success-title">User Created Successfully!</h2>
                        </div>
                        <div className="cbc-success-footer">
                            <button className="cbc-success-btn" onClick={() => {
                                setShowSuccessModal(false);
                                handleReset();
                            }}>Done</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateCBCUserForm;
