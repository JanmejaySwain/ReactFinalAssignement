import React, { useState } from 'react';
import { Search, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import './AuditTrail.css';

const AuditTrail = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [fromDate, setFromDate] = useState('2026-04-20');
    const [toDate, setToDate] = useState('2026-04-20');
    const [username, setUsername] = useState('');

    const auditData = [
        { sno: 1, fieldName: 'kitchen', userName: 'Maker', userId: 'rYl306', adminName: 'Jonathan Velasquez', adminId: 'russellsamuel@yahoo.com', createdDate: '2014-06-03', updatedDate: '2025-05-18', operation: 'Insert', requestedBy: 'chadmartinez@yahoo.com', city: 'Bhubaneswar', device: 'Android-device', country: 'India', lat: '20.2961', long: '85.8245', continent: 'Asia', ip: '192.168.1.1', address: '789 Cherry Lane, Bhubaneswar', deviceId: '1034483', mobile: '99849583', role: '4.7', userType: 'Admin' },
        { sno: 2, fieldName: 'financial', userName: 'Checker', userId: 'Vzp262', adminName: 'Michael Nelson', adminId: 'jeffrey97@hotmail.com', createdDate: '1970-10-25', updatedDate: '2008-01-10', operation: 'Update', requestedBy: 'simonmary@yahoo.com', city: 'Berlin', device: 'ios-device', country: 'Germany', lat: '52.5200', long: '13.4050', continent: 'Europe', ip: '172.16.0.4', address: '101 White Rose Avenue, Berlin', deviceId: '1134839', mobile: '3.2', role: '633456', userType: 'Admin' },
        { sno: 3, fieldName: 'until', userName: 'Maker', userId: 'AXl124', adminName: 'Christopher Ramirez', adminId: 'ocarter@hughes-hughes...', createdDate: '1974-03-25', updatedDate: '1982-01-08', operation: 'Delete', requestedBy: 'belscott@yahoo.com', city: 'New York', device: 'Windows-device', country: 'USA', lat: '40.7128', long: '-74.0060', continent: 'North America', ip: '203.82.213.23', address: '203 Willow Green Drive, NY', deviceId: '1234927', mobile: '3.3', role: '453457', userType: 'Admin' },
        { sno: 4, fieldName: 'worry', userName: 'Maker', userId: 'aY7120', adminName: 'Sara Reed', adminId: 'montgomeryedward@fg...', createdDate: '1973-06-22', updatedDate: '2005-06-22', operation: 'Update', requestedBy: 'arthur25@hotmail.com', city: 'New York', device: 'Android-device', country: 'USA', lat: '40.7128', long: '-74.0060', continent: 'North America', ip: '185.20.121.23', address: '55678 Mountain Springs, NY', deviceId: '1342627', mobile: '3.4', role: '234567', userType: 'Admin' },
        { sno: 5, fieldName: 'happen', userName: 'Checker', userId: 'ks0524', adminName: 'Joseph Oconner', adminId: 'sandra86@alexander-coh...', createdDate: '1972-07-11', updatedDate: '2001-09-26', operation: 'Delete', requestedBy: 'hutchinsonkara@clark-ga...', city: 'Toronto', device: 'ios-device', country: 'Canada', lat: '43.6532', long: '-79.3832', continent: 'North America', ip: '111.90.231.253', address: '4455 Anna Green Apt 56, Toronto', deviceId: '1548334', mobile: '2.5', role: '111223', userType: 'Admin' },
        { sno: 6, fieldName: 'case', userName: 'Checker', userId: 'khy218', adminName: 'Robert Dunn', adminId: 'elizabethgarcia@james-hu...', createdDate: '2004-10-26', updatedDate: '2001-09-27', operation: 'Update', requestedBy: 'tammyhouston@velez-ro...', city: 'London', device: 'Windows-device', country: 'UK', lat: '51.5074', long: '-0.1278', continent: 'Europe', ip: '34.34.125.10', address: '1212 Oak Manor Hills, London', deviceId: '1723456', mobile: '4.2', role: '784534', userType: 'Admin' },
        { sno: 7, fieldName: 'administration', userName: 'Maker', userId: 'nLL228', adminName: 'Michael Mann', adminId: 'crystalcollins@hotmail.com', createdDate: '2005-06-26', updatedDate: '2016-08-24', operation: 'Delete', requestedBy: 'cbeasley@yahoo.com', city: 'Bhubaneswar', device: 'Android-device', country: 'India', lat: '20.2961', long: '85.8245', continent: 'Asia', ip: '14.125.90.30', address: '5678 Pine Forest View, Bhubaneswar', deviceId: '1934483', mobile: '4.1', role: '123456', userType: 'Admin' },
        { sno: 8, fieldName: 'be', userName: 'Checker', userId: 'Ywf020', adminName: 'Angela Allen', adminId: 'jeffery97@griffin-osborne-co...', createdDate: '1973-07-11', updatedDate: '2024-12-12', operation: 'Delete', requestedBy: 'nancy69@garcia.com', city: 'Toronto', device: 'Android-device', country: 'Canada', lat: '43.6532', long: '-79.3832', continent: 'North America', ip: '112.78.213.203', address: '1247 Blue Lake View, Toronto', deviceId: '2134227', mobile: '1.2', role: '432567', userType: 'Admin' },
        { sno: 9, fieldName: 'wind', userName: 'Checker', userId: 'WQm445', adminName: 'Steven Blanchard', adminId: 'robertstewart@reyes.com', createdDate: '2006-03-21', updatedDate: '1991-11-15', operation: 'Delete', requestedBy: 'washrichard@hernandez...', city: 'Toronto', device: 'Windows-device', country: 'Canada', lat: '43.6532', long: '-79.3832', continent: 'North America', ip: '197.82.203.201', address: '1447 Ruby Rose Suite 7, Toronto', deviceId: '2334839', mobile: '4.8', role: '113483', userType: 'Admin' },
        { sno: 10, fieldName: 'computer', userName: 'Checker', userId: 'rIa259', adminName: 'Jason Schmitt', adminId: 'coreyroberts@cannon-ju...', createdDate: '2005-12-07', updatedDate: '1977-03-15', operation: 'Delete', requestedBy: 'whitekara@elizabeth-john-ju...', city: 'Toronto', device: 'Android-device', country: 'Canada', lat: '43.6532', long: '-79.3832', continent: 'North America', ip: '114.71.125.84', address: '1124 Oak Manor Hills, Toronto', deviceId: '2542721', mobile: '2.5', role: '1234567', userType: 'Admin' }
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Filters:', { fromDate, toDate, username });
    };

    return (
        <div className="at-container">
            <div className="at-content">
                {/* Filter Section */}
                <div className="at-card filter-card">
                    <form onSubmit={handleSubmit} className="at-filter-form">
                        <div className="at-form-group">
                            <label className="at-label">From Date*</label>
                            <input 
                                type="date" 
                                value={fromDate} 
                                onChange={(e) => setFromDate(e.target.value)}
                                className="at-input"
                            />
                        </div>
                        <div className="at-form-group">
                            <label className="at-label">To Date*</label>
                            <input 
                                type="date" 
                                value={toDate} 
                                onChange={(e) => setToDate(e.target.value)}
                                className="at-input"
                            />
                        </div>
                        <div className="at-form-group flex-2">
                            <label className="at-label">Username</label>
                            <input 
                                type="text" 
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="at-input"
                            />
                        </div>
                        <button type="submit" className="at-btn-maroon at-submit-btn">Submit</button>
                    </form>
                </div>

                {/* Actions and Table Section */}
                <div className="at-card table-card">
                    <div className="at-table-actions">
                        <div className="at-search-wrap">
                            <Search size={18} className="at-search-icon" />
                            <input 
                                type="text" 
                                placeholder="Search Here"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="at-search-input"
                            />
                        </div>
                        <button className="at-btn-download">
                            <Download size={18} />
                            Download Sample File
                        </button>
                    </div>

                    <div className="at-table-wrapper">
                        <table className="at-table">
                            <thead>
                                <tr>
                                    <th>SNo</th>
                                    <th>Field Name</th>
                                    <th>User Name</th>
                                    <th>User ID</th>
                                    <th>Admin Name</th>
                                    <th>Admin ID</th>
                                    <th>Created Date</th>
                                    <th>Updated Date</th>
                                    <th>Operation Performed</th>
                                    <th>Operation Requested By</th>
                                    <th>City</th>
                                    <th>Device</th>
                                    <th>Country</th>
                                    <th>Latitude</th>
                                    <th>Longitude</th>
                                    <th>Continent</th>
                                    <th>IP Address</th>
                                    <th>Full Address</th>
                                    <th>Device ID</th>
                                    <th>Mobile</th>
                                    <th>Role</th>
                                    <th>User Type</th>
                                </tr>
                            </thead>
                            <tbody>
                                {auditData.map((row) => (
                                    <tr key={row.sno}>
                                        <td>{row.sno}</td>
                                        <td>{row.fieldName}</td>
                                        <td>{row.userName}</td>
                                        <td>{row.userId}</td>
                                        <td>{row.adminName}</td>
                                        <td className="truncate-text">{row.adminId}</td>
                                        <td>{row.createdDate}</td>
                                        <td>{row.updatedDate}</td>
                                        <td>{row.operation}</td>
                                        <td className="truncate-text">{row.requestedBy}</td>
                                        <td>{row.city}</td>
                                        <td>{row.device}</td>
                                        <td>{row.country}</td>
                                        <td>{row.lat}</td>
                                        <td>{row.long}</td>
                                        <td>{row.continent}</td>
                                        <td>{row.ip}</td>
                                        <td className="at-addr-cell">{row.address}</td>
                                        <td>{row.deviceId}</td>
                                        <td>{row.mobile}</td>
                                        <td>{row.role}</td>
                                        <td>{row.userType}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Placeholder */}
                    <div className="at-pagination">
                        <div className="at-page-size">
                            Page Size: 
                            <select defaultValue="10">
                                <option value="10">10</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                            </select>
                        </div>
                        <div className="at-page-info">
                            1 to 10 of 50
                        </div>
                        <div className="at-page-nav">
                            <button disabled className="at-nav-btn"><ChevronLeft size={16} /></button>
                            <span>Page 1 of 5</span>
                            <button className="at-nav-btn"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditTrail;
