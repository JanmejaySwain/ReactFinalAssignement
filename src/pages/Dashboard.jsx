import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ProfileModal from '../components/ProfileModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import LogoutModal from '../components/LogoutModal';
import UserManagement from './UserManagement';
import WalletAdjustment from './WalletAdjustment';
import AuditTrail from './AuditTrail';
import { 
    changePassword, 
    logoutUser, 
    fetchUserList,
    fetchUserDetails
} from '../services/authService';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = ({ userData, dashboardData, onLogout }) => {
    const [isCollapsed, setCollapsed] = useState(false);
    
    // Robust role detection
    const userRole = dashboardData?.userInfo?.userType || userData?.userType || '';
    const isMaker = userRole === 'ROLE_OPS_MAKER';
    
    const [activeTab, setActiveTab] = useState('dashboard');
    const [topbarTitle, setTopbarTitle] = useState('Dashboard');

    // Automatically set title for root level tabs
    React.useEffect(() => {
        const titles = {
            'dashboard': 'Dashboard',
            'wallet': 'Wallet Adjustment',
            'audit-trail': 'Audit Trail'
        };
        if (activeTab === 'dashboard' || activeTab === 'wallet' || activeTab === 'audit-trail') {
            setTopbarTitle(titles[activeTab]);
        }
    }, [activeTab]);
    const [modalState, setModalState] = useState({
        profile: false,
        changePassword: false,
        logout: false
    });
    const [pwError, setPwError] = useState('');

    const toggleModal = (modal, isOpen) => {
        setModalState(prev => ({ ...prev, [modal]: isOpen }));
        if (modal === 'changePassword') setPwError('');
    };

    const handleVerifyChangePassword = async (oldPw, newPw, confirmPw) => {
        if (newPw !== confirmPw) {
            setPwError('New passwords do not match');
            return;
        }
        try {
            const response = await changePassword(oldPw, newPw, userData.access_token);
            if (response.status === 'SUCCESS' || response.statusCode === 200) {
                toast.success(response.message || 'Password changed successfully!');
                toggleModal('changePassword', false);
            } else {
                setPwError(response.message || 'Change password failed');
            }
        } catch (error) {
            setPwError(error.message || 'Something went wrong');
        }
    };

    const handleLogoutConfirm = async () => {
        try {
            await logoutUser(userData.access_token);
            onLogout();
        } catch (error) {
            onLogout(); // Still logout locally if API fails
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar 
                isCollapsed={isCollapsed} 
                setCollapsed={setCollapsed} 
                activeTab={activeTab}
                onTabChange={setActiveTab}
                userData={userData}
                dashboardData={dashboardData}
            />
            
            <main className="main-area">
                <Topbar 
                    title={topbarTitle}
                    userName={dashboardData?.userInfo?.userName} 
                    onOpenProfile={() => toggleModal('profile', true)}
                    onOpenChangePassword={() => toggleModal('changePassword', true)}
                    onLogout={() => toggleModal('logout', true)}
                />
                
                <div className="content-body">
                    {activeTab === 'dashboard' ? (
                        <div className="welcome-container">
                            <div className="welcome-section">
                                <div className="welcome-content-overlay">
                                    <h1 className="welcome-h1">Welcome to NSDL</h1>
                                    <p className="welcome-p">Banking made easy - Just in a jiffy</p>
                                </div>
                            </div>
                        </div>
                    ) : activeTab === 'wallet' ? (
                        <WalletAdjustment userData={userData} />
                    ) : activeTab === 'audit-trail' ? (
                        <AuditTrail />
                    ) : (
                        <UserManagement 
                            userData={userData} 
                            dashboardData={dashboardData}
                            activeTab={activeTab}
                            onTitleChange={setTopbarTitle}
                        />
                    )}
                </div>
            </main>

            {/* Modals */}
            {modalState.profile && (
                <ProfileModal 
                    userData={dashboardData?.userInfo} 
                    onClose={() => toggleModal('profile', false)} 
                />
            )}

            {modalState.changePassword && (
                <ChangePasswordModal 
                    onCancel={() => toggleModal('changePassword', false)}
                    onVerify={handleVerifyChangePassword}
                    error={pwError}
                />
            )}

            {modalState.logout && (
                <LogoutModal 
                    onConfirm={handleLogoutConfirm}
                    onCancel={() => toggleModal('logout', false)}
                />
            )}
        </div>
    );
};

export default Dashboard;
