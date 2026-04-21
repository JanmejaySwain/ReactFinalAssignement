import React, { useState } from 'react';
import { 
    LayoutDashboard, 
    Users, 
    Clock, 
    Wallet, 
    ChevronsLeft,
    ChevronsRight,
    ChevronDown,
    ChevronUp,
    UserPlus,
    FileText
} from 'lucide-react';
import fullLogo from '../assets/nsdl-logo.png';
import iconLogo from '../assets/nsdl_icon_logo.png';

const Sidebar = ({ isCollapsed, setCollapsed, activeTab, onTabChange, userData, dashboardData }) => {
    const userRole = dashboardData?.userInfo?.userType || userData?.userType || '';
    const isMaker = userRole === 'ROLE_OPS_MAKER';
    const [userMgmtOpen, setUserMgmtOpen] = useState(false);

    return (
        <aside className={`sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}>
            <div className="sidebar-header">
                <img 
                    src={isCollapsed ? iconLogo : fullLogo} 
                    alt="NSDL Logo" 
                    className="sidebar-logo" 
                    onClick={() => onTabChange('dashboard')}
                    style={{ cursor: 'pointer' }}
                />
            </div>
            
            <div className="toggle-btn" onClick={() => setCollapsed(!isCollapsed)}>
                {isCollapsed ? <ChevronsRight size={14} /> : <ChevronsLeft size={14} />}
            </div>

            <nav className="nav-menu">
                {/* Dashboard */}
                <div 
                    className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                    onClick={() => onTabChange('dashboard')}
                >
                    <LayoutDashboard size={20} className="nav-icon" />
                    {!isCollapsed && <span className="nav-text">Dashboard</span>}
                </div>

                {/* User Management */}
                <div className="menu-group">
                    <div 
                        className={`nav-item ${activeTab.startsWith('user-mgmt') ? 'nav-item-parent-active' : ''}`}
                        onClick={() => { if (!isCollapsed) setUserMgmtOpen(!userMgmtOpen); }}
                    >
                        <Users size={20} className="nav-icon" />
                        {!isCollapsed && (
                            <>
                                <span className="nav-text">User Management</span>
                                <div className="submenu-toggle">
                                    {userMgmtOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </div>
                            </>
                        )}
                    </div>
                    
                    {!isCollapsed && userMgmtOpen && (
                        <div className="submenu">
                            {isMaker && (
                                <div 
                                    className={`submenu-item ${activeTab === 'user-mgmt/create-cbc' ? 'submenu-item-active' : ''}`}
                                    onClick={() => onTabChange('user-mgmt/create-cbc')}
                                >
                                    <UserPlus size={18} />
                                    <span>Create CBC User</span>
                                </div>
                            )}
                            <div 
                                className={`submenu-item ${activeTab === 'user-mgmt/user-request' ? 'submenu-item-active' : ''}`}
                                onClick={() => onTabChange('user-mgmt/user-request')}
                            >
                                <FileText size={18} />
                                <span>User Request</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Audit Trail */}
                <div 
                    className={`nav-item ${activeTab === 'audit-trail' ? 'active' : ''}`}
                    onClick={() => onTabChange('audit-trail')}
                >
                    <Clock size={20} className="nav-icon" />
                    {!isCollapsed && <span className="nav-text">Audit Trail</span>}
                </div>

                {/* Wallet Adjustment */}
                <div 
                    className={`nav-item ${activeTab === 'wallet' ? 'active' : ''}`}
                    onClick={() => onTabChange('wallet')}
                >
                    <Wallet size={20} className="nav-icon" />
                    {!isCollapsed && <span className="nav-text">Wallet Adjustment</span>}
                </div>
            </nav>
        </aside>
    );
};

export default Sidebar;
