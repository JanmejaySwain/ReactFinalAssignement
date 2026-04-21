import React, { useState } from 'react';
import { Bell, ChevronDown, User, Key, LogOut } from 'lucide-react';

const Topbar = ({ title, userName, onOpenProfile, onOpenChangePassword, onLogout }) => {
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const handleAction = (callback) => {
        setShowProfileMenu(false);
        callback();
    };

    return (
        <header className="topbar">
            <div className="page-title">{title || 'Dashboard'}</div>
            
            <div className="topbar-right">
                {/* ... bell ... */}
                <div className="notification-bell">
                    <Bell size={24} />
                    <div className="notification-dot"></div>
                </div>

                <div 
                    className="user-profile" 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                >
                    <img 
                        src="https://www.w3schools.com/howto/img_avatar.png" 
                        alt="User" 
                        className="user-avatar" 
                    />
                    <span className="user-info">{userName || 'User'}</span>
                    <ChevronDown size={18} />

                    {showProfileMenu && (
                        <div className="profile-dropdown">
                            <div className="dropdown-item" onClick={() => handleAction(onOpenProfile)}>
                                <User size={18} />
                                <span>Profile</span>
                            </div>
                            <div className="dropdown-item" onClick={() => handleAction(onOpenChangePassword)}>
                                <Key size={18} />
                                <span>Change Password</span>
                            </div>
                            <div className="dropdown-divider"></div>
                            <div className="dropdown-item" onClick={() => handleAction(onLogout)}>
                                <LogOut size={18} />
                                <span>Logout</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Topbar;
