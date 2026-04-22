import React, { useState } from 'react';
import UserRequestForm from '../components/UserRequestForm';
import CreateCBCUserForm from '../components/CreateCBCUserForm';
import UserListTable from '../components/UserListTable';
import UserDetails from '../components/UserDetails';
import UserFunctionalities from '../components/UserFunctionalities';
import toast from 'react-hot-toast';
import { fetchUserList, fetchUserDetails } from '../services/authService';
import './UserManagement.css';

const UserManagement = ({ userData, dashboardData, activeTab, onTitleChange }) => {
    const [searchResults, setSearchResults] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [lastSearchPayload, setLastSearchPayload] = useState(null);
    const [detailsData, setDetailsData] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsSuccessMsg, setDetailsSuccessMsg] = useState('');
    const [view, setView] = useState('form'); // 'form' | 'details' | 'functionalities'
    const [selectedUserForFeatures, setSelectedUserForFeatures] = useState(null);

    const subPage = activeTab.split('/')[1] || 'user-request';

    React.useEffect(() => {
        setSearchResults(null);
        setErrorMsg('');
    }, [subPage]);

    // Centralized Title Management
    React.useEffect(() => {
        let title = 'User Management';
        if (view === 'details') {
            title = 'User Management / User-details';
        } else if (view === 'functionalities') {
            title = 'User Management / Functionalities';
        } else {
            title = `User Management / ${subPage === 'user-request' ? 'User Request' : 'Create CBC User'}`;
        }
        onTitleChange(title);
    }, [view, subPage, onTitleChange]);

    const loggedInUserName = dashboardData?.userInfo?.userName || '';
    const loggedInUserType = dashboardData?.userInfo?.userType || userData?.userType || '';
    const token = userData?.access_token || '';

    const handleSearch = async (payload) => {
        setLoading(true);
        setErrorMsg('');
        setSearchResults(null);
        setLastSearchPayload(payload);
        try {
            const results = await fetchUserList(payload, loggedInUserType, token);
            if (results?.success === false) {
                setErrorMsg(results.message || 'No records found.');
            } else {
                setSearchResults(results);
            }
        } catch (error) {
            setErrorMsg('Failed to fetch user list. Please try again.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (record) => {
        console.log('--- Fetching User Details ---');
        console.log('Record Object:', record);
        
        setDetailsLoading(true);
        setDetailsSuccessMsg('');
        try {
            const identifier = record.username || record._id || record['1']?.email || record['1']?.mobileNumber;
            
            let targetUserRole = 'Agent';
            if (typeof identifier === 'string') {
                if (identifier.startsWith('CBCM')) {
                    targetUserRole = 'CBC Maker';
                } else if (identifier.startsWith('CBC')) {
                    targetUserRole = 'CBC';
                }
            }
            
            if (!identifier) {
                throw new Error('Could not find a valid identifier (username/email/id) for this record.');
            }

            const result = await fetchUserDetails(identifier, targetUserRole, loggedInUserType, token);
            
            if (result) {
                setDetailsData(result);
                setDetailsSuccessMsg('User details fetched successfully');
                setView('details');
                toast.success('User details fetched successfully');
            } else {
                throw new Error('API returned empty result');
            }
        } catch (err) {
            console.error('View Details Error:', err);
            toast.error(err.message || 'Failed to fetch user details');
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleFeatureUpdate = (record) => {
        setSelectedUserForFeatures(record);
        setView('functionalities');
    };

    const handleBackToList = () => {
        setView('form');
        setDetailsData(null);
        setSelectedUserForFeatures(null);
    };

    const handleSaveFeatures = async () => {
        if (lastSearchPayload) {
            await handleSearch(lastSearchPayload);
        }
        handleBackToList();
    };

    // Render details page
    if (view === 'details' && detailsData) {
        return (
            <UserDetails
                data={detailsData}
                onBack={handleBackToList}
                successMsg={detailsSuccessMsg}
                isMaker={loggedInUserType === 'ROLE_OPS_MAKER'}
                token={token}
            />
        );
    }

    // Render functionalities page
    if (view === 'functionalities' && selectedUserForFeatures) {
        return (
            <UserFunctionalities
                user={selectedUserForFeatures}
                onBack={handleBackToList}
                onSave={handleSaveFeatures}
                token={token}
            />
        );
    }

    return (
        <div className="user-management-page">
            <div className="um-content">
                {subPage === 'user-request' && (
                    <UserRequestForm
                        loggedInUserName={loggedInUserName}
                        onSearch={handleSearch}
                        isMaker={loggedInUserType === 'ROLE_OPS_MAKER'}
                    />
                )}

                {subPage === 'create-cbc' && (
                    <CreateCBCUserForm 
                        loggedInUserName={loggedInUserName} 
                        token={token}
                    />
                )}

                {loading && (
                    <div className="um-loader">
                        <div className="um-spinner"></div>
                        Fetching results...
                    </div>
                )}

                {detailsLoading && (
                    <div className="um-loader">
                        <div className="um-spinner"></div>
                        Fetching user details...
                    </div>
                )}

                {errorMsg && !loading && (
                    <div className="um-error-banner">
                        ⚠ {errorMsg}
                    </div>
                )}

                {subPage === 'user-request' && searchResults && !loading && (
                    <div className="results-container">
                        <UserListTable
                            data={searchResults}
                            onViewDetails={handleViewDetails}
                            onFeatureUpdate={handleFeatureUpdate}
                            isMaker={loggedInUserType === 'ROLE_OPS_MAKER'}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserManagement;
