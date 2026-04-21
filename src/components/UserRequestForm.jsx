import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import '../pages/UserManagement.css';

const UserRequestForm = ({ loggedInUserName, onSearch, isMaker }) => {
    const [searchMode, setSearchMode] = useState('date');
    const [formData, setFormData] = useState({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        userType: 'CBC',
        status: 'ALL',
        searchUsername: ''
    });

    const userTypes = isMaker ? ['CBC'] : ['ALL', 'CBC', 'CBC Maker', 'Master Distributor', 'Distributor', 'Agent'];
    const statuses = ['ALL', 'Approved', 'Pending', 'Rejected'];

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        let payload;
        if (searchMode === 'date') {
            payload = {
                status: formData.status.toUpperCase(),
                username: loggedInUserName,
                startDate: formData.startDate,
                endDate: formData.endDate,
                role: formData.userType
            };
        } else {
            // Determine role based on prefix for username search
            const uname = formData.searchUsername || '';
            let dynamicRole = 'Agent';
            if (uname.startsWith('CBCM')) {
                dynamicRole = 'CBC Maker';
            } else if (uname.startsWith('CBC')) {
                dynamicRole = 'CBC';
            }

            payload = {
                searchUsername: uname,
                role: dynamicRole
            };
        }
        
        onSearch(payload);
    };

    return (
        <div className="user-request-card">
            <div className="search-mode-toggles">
                <label className="radio-label">
                    <input 
                        type="radio" 
                        name="searchMode" 
                        checked={searchMode === 'date'} 
                        onChange={() => setSearchMode('date')}
                    />
                    <span className="radio-custom"></span>
                    Search by Date Range
                </label>
                <label className="radio-label">
                    <input 
                        type="radio" 
                        name="searchMode" 
                        checked={searchMode === 'username'} 
                        onChange={() => setSearchMode('username')}
                    />
                    <span className="radio-custom"></span>
                    Search by User Name
                </label>
            </div>

            <form onSubmit={handleSubmit} className="search-form">
                {searchMode === 'date' ? (
                    <div className="form-row">
                        <div className="form-group">
                            <label className="field-label-top">From Date*</label>
                            <div className="input-with-icon">
                                <input 
                                    type="date" 
                                    value={formData.startDate}
                                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="field-label-top">To Date*</label>
                            <div className="input-with-icon">
                                <input 
                                    type="date" 
                                    value={formData.endDate}
                                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="field-label-top">User Type</label>
                            <div className="select-wrapper">
                                <select 
                                    value={formData.userType}
                                    onChange={(e) => handleInputChange('userType', e.target.value)}
                                >
                                    {userTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </select>
                                <ChevronDown className="select-icon" size={16} />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="field-label-top">Status</label>
                            <div className="select-wrapper">
                                <select 
                                    value={formData.status}
                                    onChange={(e) => handleInputChange('status', e.target.value)}
                                >
                                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                <ChevronDown className="select-icon" size={16} />
                            </div>
                        </div>

                        <button type="submit" className="btn-maroon search-submit">Submit</button>
                    </div>
                ) : (
                    <div className="form-row">
                        <div className="form-group flex-2">
                            <div className="input-outlined-simple">
                                <input 
                                    type="text" 
                                    placeholder="Username*"
                                    value={formData.searchUsername}
                                    onChange={(e) => handleInputChange('searchUsername', e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn-maroon search-submit">Submit</button>
                    </div>
                )}
            </form>
        </div>
    );
};

export default UserRequestForm;
