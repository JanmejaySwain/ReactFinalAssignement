import axios from 'axios';

const ENCRYPTION_KEY = import.meta.env.VITE_ENCRYPTION_KEY;
const BASIC_AUTH = import.meta.env.VITE_LOGIN_BASIC_AUTH;
const ENCR_URL = import.meta.env.VITE_ENCR_URL;
const DECR_URL = import.meta.env.VITE_DECR_URL;
const LOGIN_URL = import.meta.env.VITE_LOGIN_URL;
const DASHBOARD_URL = import.meta.env.VITE_DASHBOARD_URL;
const FORGOT_PW_OTP_URL = import.meta.env.VITE_FORGOT_PW_OTP_URL;
const VERIFY_OTP_URL = import.meta.env.VITE_VERIFY_OTP_URL;
const CHANGE_PASSWORD_URL = import.meta.env.VITE_CHANGE_PASSWORD_URL;
const LOGOUT_URL = import.meta.env.VITE_LOGOUT_URL;
const FETCH_USER_LIST_CHECKER_URL = import.meta.env.VITE_FETCH_USER_LIST_CHECKER_URL;
const FETCH_USER_LIST_MAKER_URL = import.meta.env.VITE_FETCH_USER_LIST_MAKER_URL;
const CHECKER_PASS_KEY = import.meta.env.VITE_CHECKER_PASS_KEY;
const FETCH_USER_DETAILS_CHECKER_URL = import.meta.env.VITE_FETCH_USER_DETAILS_CHECKER_URL;
const FETCH_USER_DETAILS_MAKER_URL = import.meta.env.VITE_FETCH_USER_DETAILS_MAKER_URL;
const FILE_UPLOAD_URL = import.meta.env.VITE_FILE_UPLOAD_URL;
const ORG_NAME = import.meta.env.VITE_ORG_NAME;
const CBC_ONBOARD_URL = import.meta.env.VITE_CBC_ONBOARD_URL;
const PIN_LOOKUP_URL = import.meta.env.VITE_PIN_LOOKUP_URL || 'https://services-v2.iserveu.online/isu/pincode/getCityStateDistrictAndroid';
const CBC_STATUS_UPDATE_URL = import.meta.env.VITE_CBC_STATUS_UPDATE_URL;

const api = axios.create();

/**
 * Change Password API
 */
export const changePassword = async (oldPassword, newPassword, token) => {
    try {
        const response = await axios.post(CHANGE_PASSWORD_URL, { oldPassword, newPassword }, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        if (error.response && error.response.data) {
            throw error.response.data;
        }
        throw error;
    }
};

/**
 * Logout API
 */
export const logoutUser = async (token) => {
    try {
        const response = await axios.post(LOGOUT_URL, {}, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Logout failed:', error);
        throw error;
    }
};

/**
 * Update CBC User Status (Checker Only)
 */
export const updateCBCStatus = async (payload, token) => {
    try {
        const requestPayload = await encryptData(payload);
        const url = CBC_STATUS_UPDATE_URL || '/api-checker/user_onboarding_report/cbc-status-update';
        
        const headers = {
            'Authorization': token,
            'Content-Type': 'application/json',
            'pass_key': CHECKER_PASS_KEY
        };

        const response = await axios.post(url, requestPayload, { headers });
        
        if (response.data && response.data.ResponseData) {
            return await decryptData(response.data.ResponseData);
        }
        return response.data;
    } catch (error) {
        console.error('CBC Status Update failed:', error);
        throw error;
    }
};

/**
 * Send Forgot Password OTP
 */
export const sendForgotPasswordOTP = async (userName) => {
    try {
        const response = await axios.post(`${FORGOT_PW_OTP_URL}?userName=${userName}`, {}, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Send OTP failed:', error);
        throw error;
    }
};

/**
 * Verify OTP and Send Temporary Password
 */
export const verifyForgotPasswordOTP = async (userName, otp) => {
    try {
        const response = await axios.post(VERIFY_OTP_URL, { userName, otp }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Verify OTP failed:', error);
        throw error;
    }
};

/**
 * Step 1: Encrypt the payload
 */
export const encryptData = async (payload) => {
    try {
        const response = await axios.post(ENCR_URL, payload, {
            headers: {
                'key': ENCRYPTION_KEY,
                'Content-Type': 'application/json'
            }
        });
        return response.data; // Expected { RequestData: "..." }
    } catch (error) {
        console.error('Encryption failed:', error);
        throw error;
    }
};

/**
 * Step 2: Login with encrypted data
 */
export const login = async (encryptedData) => {
    try {
        const response = await axios.post(LOGIN_URL, encryptedData, {
            headers: {
                'Authorization': `Basic ${BASIC_AUTH}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data; // Expected { ResponseData: "..." }
    } catch (error) {
        console.error('Login failed:', error);
        throw error;
    }
};

/**
 * Step 3: Decrypt the response
 */
export const decryptData = async (encryptedResponse) => {
    try {
        const response = await axios.post(DECR_URL, { req: encryptedResponse }, {
            headers: {
                'key': ENCRYPTION_KEY,
                'Content-Type': 'application/json'
            }
        });
        return response.data; // The real user object / data
    } catch (error) {
        console.error('Decryption failed:', error);
        throw error;
    }
};

/**
 * Fetch Dashboard data
 */
export const fetchDashboardData = async (token) => {
    try {
        const response = await axios.get(DASHBOARD_URL, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        // The dashboard response also comes encrypted as per user logs
        if (response.data && response.data.ResponseData) {
            return await decryptData(response.data.ResponseData);
        }
        return response.data;
    } catch (error) {
        console.error('Dashboard fetch failed:', error);
        throw error;
    }
};

/**
 * Fetch User List (Maker / Checker)
 */
export const fetchUserList = async (payload, userRole, token) => {
    try {
        const isMaker = userRole === 'ROLE_OPS_MAKER';
        
        // 1. Prepare payload (Encrypt only for Checker)
        const requestPayload = isMaker ? payload : await encryptData(payload);

        // 2. Select URL and Headers based on role
        const url = isMaker ? FETCH_USER_LIST_MAKER_URL : FETCH_USER_LIST_CHECKER_URL;
        
        const headers = {
            'Authorization': token,
            'Content-Type': 'application/json'
        };

        // Checker specific header
        if (!isMaker) {
            headers['pass_key'] = CHECKER_PASS_KEY;
        }

        const response = await axios.post(url, requestPayload, { headers });
        
        // 3. Handle response (Decrypt only for Checker)
        if (!isMaker && response.data && response.data.ResponseData) {
            return await decryptData(response.data.ResponseData);
        }
        
        return response.data;
    } catch (error) {
        console.error('Fetch user list failed:', error);
        throw error;
    }
};

/**
 * Fetch User Details (Maker / Checker)
 */
export const fetchUserDetails = async (username, userRole2, userRole, token) => {
    console.log('fetchUserDetails service called with:', { username, userRole2, userRole, token: token ? 'EXISTS' : 'MISSING' });
    try {
        const payload = { username, userRole: userRole2 };
        
        const isMaker = userRole === 'ROLE_OPS_MAKER';
        
        // 1. Prepare payload (Encrypt only for Checker)
        const requestPayload = isMaker ? payload : await encryptData(payload);

        // Use environment variables or hardcoded fallbacks to prevent /undefined errors
        const baseUrl = isMaker ? FETCH_USER_DETAILS_MAKER_URL : FETCH_USER_DETAILS_CHECKER_URL;
        const fallbackUrl = isMaker 
            ? '/api-maker/user_onboarding/fetch-user-details' 
            : '/api-checker/user_onboarding_report/fetch-user-details';
            
        const url = baseUrl || fallbackUrl;

        const headers = {
            'Authorization': token,
            'Content-Type': 'application/json'
        };
        if (!isMaker) {
            headers['pass_key'] = CHECKER_PASS_KEY;
        }

        const response = await axios.post(url, requestPayload, { headers });

        // 2. Handle response (Decrypt only for Checker)
        if (!isMaker && response.data && response.data.ResponseData) {
            const decData = await decryptData(response.data.ResponseData);
            return decData;
        }
        return response.data;
    } catch (error) {
        console.error('Fetch user details failed in service:', error);
        throw error;
    }
};

/**
 * Fetch User Details for Wallet Adjustment (Unencrypted)
 */
export const fetchWalletUserDetails = async (username, token) => {
    try {
        let userRole = 'Agent';
        if (username.startsWith('CBCM')) {
            userRole = 'CBC Maker';
        } else if (username.startsWith('CBC')) {
            userRole = 'CBC';
        }

        const payload = { username, userRole };
        const url = 'https://apidev.iserveu.online/NSDL/user_onboarding/fetch-user-details';
        
        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': token,
                'pass_key': CHECKER_PASS_KEY,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Wallet Adjustment fetch failed:', error);
        throw error;
    }
};

/**
 * Perform Wallet Adjustment (Credit/Debit)
 */
export const performWalletAdjustment = async (username, amount, remarks, operation) => {
    try {
        const payload = {
            userName: username,
            amount: amount.toString(),
            remarks: remarks,
            api_user: 'WEBUSER',
            transaction: operation === 'Credit' ? 'PAY' : 'DEBIT'
        };
        const url = 'https://services-v2.iserveu.online/NSDLAB/wallet_topup/admin/payDebit';
        
        const response = await axios.post(url, payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Wallet adjustment failed:', error);
        if (error.response && error.response.data) {
            throw error.response.data;
        }
        throw error;
    }
};

/**
 * Upload PDF/Image to Cloud
 */
export const uploadFile = async (file, username, token, onProgress) => {
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('orgname', ORG_NAME);
        formData.append('username', username);

        const response = await axios.post(FILE_UPLOAD_URL, formData, {
            headers: {
                'Authorization': token,
                'pass_key': CHECKER_PASS_KEY,
                'Content-Type': 'multipart/form-data'
            },
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                if (onProgress) onProgress(percentCompleted);
            }
        });
        
        // Robust extraction of ResponseData
        const encryptedDataStr = response.data?.ResponseData || response.data?.responseData || response.data;
        console.log('ENCRYPTED_UPLOAD_RESPONSE:', encryptedDataStr);
        
        const decryptedResponse = await decryptData(encryptedDataStr);
        console.log('DECRYPTED_UPLOAD_RAW:', decryptedResponse);
        
        // Handle response safely
        let result = decryptedResponse;
        if (typeof decryptedResponse === 'string') {
            try {
                result = JSON.parse(decryptedResponse);
            } catch (e) {
                console.warn('Decrypted response is not JSON, treating as raw string/path');
                result = { status: 'SUCCESS', data: decryptedResponse };
            }
        }
        
        console.log('FILE_UPLOAD_FINAL_RESULT:', result);
        return result; 
    } catch (error) {
        console.error('File upload failed:', error);
        throw error;
    }
};

/**
 * CBC Onboard / Create User
 */
export const cbcOnboard = async (payload, token) => {
    try {
        const response = await axios.post(CBC_ONBOARD_URL, payload, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        
        // Response decryption (Standard for Maker APIs)
        if (response.data && response.data.ResponseData) {
            const decData = await decryptData(response.data.ResponseData);
            return typeof decData === 'string' ? JSON.parse(decData) : decData;
        }
        
        return response.data;
    } catch (error) {
        console.error('CBC Onboarding failed:', error);
        if (error.response && error.response.data) {
            throw error.response.data;
        }
        throw error;
    }
};

/**
 * Update Product Features Request (Maker)
 */
export const updateFeaturesRequest = async (payload, token) => {
    try {
        const url = '/api-maker/user_onboarding/update-features-request';
        
        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });

        if (response.data && response.data.ResponseData) {
            const decData = await decryptData(response.data.ResponseData);
            return typeof decData === 'string' ? JSON.parse(decData) : decData;
        }
        return response.data;
    } catch (error) {
        console.error('Feature update request failed:', error);
        if (error.response && error.response.data) {
            throw error.response.data;
        }
        throw error;
    }
};

/**
 * Fetch City/State/District by PIN
 */
export const fetchAddressByPin = async (pin) => {
    try {
        const response = await axios.post(PIN_LOOKUP_URL, { pin: Number(pin) });
        // The API returns nested data as per sample: response.data.data.data
        if (response.data && response.data.statusCode === 0) {
            return response.data.data.data;
        }
        return null;
    } catch (error) {
        console.error('PIN lookup failed:', error);
        return null;
    }
};
