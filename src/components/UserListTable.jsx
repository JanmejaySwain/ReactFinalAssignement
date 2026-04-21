import React, { useState } from 'react';
import { MoreVertical, Search, Download, X, ArrowUp, ArrowDown } from 'lucide-react';
import * as XLSX from 'xlsx';

const STATUS_COLORS = {
    APPROVED: { bg: '#D1FAE5', color: '#065F46' },
    PENDING:  { bg: '#FEF3C7', color: '#92400E' },
    REJECTED: { bg: '#FEE2E2', color: '#991B1B' },
    SUCCESS:  { bg: '#D1FAE5', color: '#065F46' },
};

const ACTIVE_MAP = {
    1: { label: 'ACTIVE',   bg: '#D1FAE5', color: '#065F46' },
    0: { label: 'INACTIVE', bg: '#FEE2E2', color: '#991B1B' },
};

const fmtDate = (ts) => {
    if (!ts) return '-';
    return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const Badge = ({ status, colorMap }) => {
    const s = colorMap?.[status] || STATUS_COLORS[status] || { bg: '#F3F4F6', color: '#374151' };
    return (
        <span style={{
            background: s.bg, color: s.color,
            padding: '2px 10px', borderRadius: 12,
            fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap'
        }}>
            {s.label || status || '-'}
        </span>
    );
};

const ActionBtn = ({ label, color, disabled, onClick }) => (
    <button 
        disabled={disabled}
        onClick={onClick}
        style={{
            background: disabled ? '#C18D8D' : color, 
            color: 'white', 
            border: 'none', 
            borderRadius: 4,
            padding: '4px 14px', 
            fontSize: 11, 
            fontWeight: 700, 
            cursor: disabled ? 'default' : 'pointer', 
            marginRight: 4,
            opacity: disabled ? 0.8 : 1,
            transition: 'all 0.2s'
        }}
    >
        {label}
    </button>
);

const SortableHeader = ({ label, sortKey, sortConfig, onSort, className }) => {
    if (!sortKey) return <th className={className}>{label}</th>;
    
    const isActive = sortConfig.key === sortKey;
    return (
        <th 
            className={(className || '') + ' sortable-th'} 
            onClick={() => onSort(sortKey)}
            style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {label}
                <span className={`sort-icon ${isActive ? 'active' : ''}`}>
                    {isActive && sortConfig.direction === 'desc' ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
                </span>
            </div>
        </th>
    );
};

const UserListTable = ({ data, onViewDetails, onFeatureUpdate, isMaker }) => {
    const [search,  setSearch]  = useState('');
    const [perPage, setPerPage] = useState(5);
    const [page,    setPage]    = useState(1);
    const [showRemarksModal, setShowRemarksModal] = useState(false);
    const [activeRemarks, setActiveRemarks] = useState({});
    const [sortConfig, setSortConfig] = useState({ key: 'sno', direction: 'asc' });

    const records = data?.resultObj?.result || [];

    const recordsWithIndex = records.map((r, i) => ({ ...r, _originalIndex: i }));

    const filtered = recordsWithIndex.filter(r => {
        const q     = search.toLowerCase();
        const name  = `${r['1']?.firstName || ''} ${r['1']?.lastName || ''}`.toLowerCase();
        const uname = (r.username || r._id || '').toLowerCase();
        return name.includes(q) || uname.includes(q);
    });

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const sorted = [...filtered].sort((a, b) => {
        const key = sortConfig.key;
        let valA, valB;

        if (key === 'sno') {
            valA = a._originalIndex;
            valB = b._originalIndex;
        } else if (key === 'name') {
            valA = `${a['1']?.firstName || ''} ${a['1']?.lastName || ''}`.toLowerCase();
            valB = `${b['1']?.firstName || ''} ${b['1']?.lastName || ''}`.toLowerCase();
        } else if (key === 'username') {
            valA = (a.username || a._id || '').toLowerCase();
            valB = (b.username || b._id || '').toLowerCase();
        } else if (key === 'productFeatureUpdateReq') {
            valA = a.productFeatureUpdateReq ? 1 : 0;
            valB = b.productFeatureUpdateReq ? 1 : 0;
        } else {
            valA = a[key] || '';
            valB = b[key] || '';
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
        }

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
    const paginated  = sorted.slice((page - 1) * perPage, page * perPage);

    const handleDownloadExcel = () => {
        const exportData = sorted.map((rec, index) => {
            const baseData = {
                'Sr. No.': index + 1,
                'Name': `${rec['1']?.firstName || ''} ${rec['1']?.lastName || ''}`.trim() || '-',
            };

            if (isMaker) {
                return {
                    ...baseData,
                    'Status Code': rec.status_code ?? '-',
                    'Approved By': rec.approvedBy || '-',
                    'Feature Api Status': rec.featureApiStatus || '-',
                    'Bc Id': rec.bc_id || '-',
                    'Created At': fmtDate(rec.createdAt),
                    'Updated At': fmtDate(rec.updatedAt),
                    'Bank Code': rec.bankCode || '-',
                    'Updated By': rec.updatedBy || '-',
                    'Product Feature Upd Req': rec.productFeatureUpdateReq === true ? 'TRUE' : 'FALSE',
                    'Approval Level': rec.approved_level || '-',
                    'Active Status': ACTIVE_MAP[rec.activeStatus]?.label || '-',
                    'Created By': rec.createdBy || '-',
                    'User Role': rec.userRole || '-',
                    'Username': rec.username || rec._id || '-',
                    'Status': rec.status || '-',
                    'Bc Reg Api Status': rec.bcRegistrationApiStatus || '-',
                };
            } else {
                return {
                    ...baseData,
                    'Username': rec.username || rec._id || '-',
                    'Bank Code': rec.bankCode || '-',
                    'Status': rec.status || '-',
                    'Approved level': rec.approved_level || '-',
                    'Status code': rec.status_code ?? '-',
                    'Created By': rec.createdBy || '-',
                    'Approved By': rec.approvedBy || '-',
                    'Updated By': rec.updatedBy || '-',
                    'User Role': rec.userRole || '-',
                    'Bc Id': rec.bc_id || '-',
                    'Active Status': ACTIVE_MAP[rec.activeStatus]?.label || '-',
                    'Product Feature Update Req': rec.productFeatureUpdateReq === true ? 'TRUE' : 'FALSE',
                    'Created At': fmtDate(rec.createdAt),
                    'Updated At': fmtDate(rec.updatedAt),
                    'Bc Registration Api Status': rec.bcRegistrationApiStatus || '-',
                    'Feature Api Status': rec.featureApiStatus || '-',
                };
            }
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'user_details_report');
        XLSX.writeFile(workbook, 'user_details_report.xlsx');
    };

    return (
        <div className="user-list-table-wrap">
            {/* Toolbar */}
            <div className="table-toolbar">
                <div className="table-search-box">
                    <Search size={14} className="search-ic" />
                    <input
                        placeholder="Search Here"
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(1); }}
                    />
                </div>
                <button className="download-excel-btn" onClick={handleDownloadExcel}>
                    <Download size={14} />
                    Download Excel File
                </button>
            </div>

            {/* Table */}
            <div className="table-scroll-x">
                <table className="user-table">
                    <thead>
                        <tr>
                            {isMaker ? (
                                <>
                                    <SortableHeader label="Sr. No." sortKey="sno" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Status Code" sortKey="status_code" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Approved By" sortKey="approvedBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Feature Api Status" sortKey="featureApiStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bc Id" sortKey="bc_id" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Created At" sortKey="createdAt" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Updated At" sortKey="updatedAt" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bank Code" sortKey="bankCode" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Updated By" sortKey="updatedBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Product Feature Upd Req" sortKey="productFeatureUpdateReq" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Approval Level" sortKey="approved_level" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Active Status" sortKey="activeStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Created By" sortKey="createdBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="User Role" sortKey="userRole" sortConfig={sortConfig} onSort={handleSort} />
                                    <th>Remarks</th>
                                    <SortableHeader label="Username" sortKey="username" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Status" sortKey="status" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bc Reg Api Status" sortKey="bcRegistrationApiStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <th>Actions</th>
                                    <th>Feature Update</th>
                                    <th className="th-sticky-right">Details</th>
                                </>
                            ) : (
                                <>
                                    <SortableHeader label="Sr. No." sortKey="sno" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Username" sortKey="username" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bank Code" sortKey="bankCode" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Status" sortKey="status" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Approved level" sortKey="approved_level" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Status code" sortKey="status_code" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Created By" sortKey="createdBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Approved By" sortKey="approvedBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Updated By" sortKey="updatedBy" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="User Role" sortKey="userRole" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bc Id" sortKey="bc_id" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Active Status" sortKey="activeStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Product Feature Update Req" sortKey="productFeatureUpdateReq" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Created At" sortKey="createdAt" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Updated At" sortKey="updatedAt" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Bc Registration Api Status" sortKey="bcRegistrationApiStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <SortableHeader label="Feature Api Status" sortKey="featureApiStatus" sortConfig={sortConfig} onSort={handleSort} />
                                    <th>Remarks</th>
                                    <th className="th-sticky-right">Details</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {paginated.length === 0 ? (
                            <tr>
                                <td colSpan={22} className="td-empty">No records found</td>
                            </tr>
                        ) : paginated.map((rec, idx) => {
                            const name       = `${rec['1']?.firstName || ''} ${rec['1']?.lastName || ''}`.trim();
                            const username   = rec.username || rec._id || '-';
                            const active     = ACTIVE_MAP[rec.activeStatus] || { label: '-', bg: '#F3F4F6', color: '#374151' };
                            const isApproved = rec.status === 'APPROVED';

                            return (
                                <tr key={username + idx}>
                                    {isMaker ? (
                                        <>
                                            <td>{rec._originalIndex + 1}</td>
                                            <td>{name || '-'}</td>
                                            <td>{rec.status_code ?? '-'}</td>
                                            <td>{rec.approvedBy || '-'}</td>
                                            <td>{rec.featureApiStatus || '-'}</td>
                                            <td>{rec.bc_id || '-'}</td>
                                            <td>{fmtDate(rec.createdAt)}</td>
                                            <td>{fmtDate(rec.updatedAt)}</td>
                                            <td>{rec.bankCode || '-'}</td>
                                            <td>{rec.updatedBy || '-'}</td>
                                            <td>{rec.productFeatureUpdateReq === true ? 'TRUE' : 'FALSE'}</td>
                                            <td><span className="level-text">{rec.approved_level || '-'}</span></td>
                                            <td><Badge status={rec.activeStatus} colorMap={ACTIVE_MAP} /></td>
                                            <td>{rec.createdBy || '-'}</td>
                                            <td>{rec.userRole || '-'}</td>
                                            <td>
                                                <div className="remarks-cell">
                                                    <button 
                                                        className="remarks-search-btn"
                                                        onClick={() => {
                                                            setActiveRemarks(rec.remarks || {});
                                                            setShowRemarksModal(true);
                                                        }}
                                                    >
                                                        <Search size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                            <td>{username}</td>
                                            <td><Badge status={rec.status} /></td>
                                            <td>{rec.bcRegistrationApiStatus || '-'}</td>
                                            <td className="action-cell">
                                                <ActionBtn label="Update" color="#8D0A0A" disabled={true} />
                                            </td>
                                            <td>
                                                <ActionBtn 
                                                    label="Update" 
                                                    color="#8D0A0A" 
                                                    disabled={!isApproved} 
                                                    onClick={() => onFeatureUpdate(rec)}
                                                />
                                            </td>
                                            <td className="details-cell td-sticky-right">
                                                <button
                                                    className="three-dot-btn"
                                                    title="View Details"
                                                    onClick={() => onViewDetails(rec)}
                                                >
                                                    <MoreVertical size={18} />
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td>{rec._originalIndex + 1}</td>
                                            <td>{name || '-'}</td>
                                            <td>{username}</td>
                                            <td>{rec.bankCode || '-'}</td>
                                            <td><Badge status={rec.status} /></td>
                                            <td><span className="level-text">{rec.approved_level || '-'}</span></td>
                                            <td>{rec.status_code ?? '-'}</td>
                                            <td>{rec.createdBy || '-'}</td>
                                            <td>{rec.approvedBy || '-'}</td>
                                            <td>{rec.updatedBy || '-'}</td>
                                            <td>{rec.userRole || '-'}</td>
                                            <td>{rec.bc_id || '-'}</td>
                                            <td><Badge status={rec.activeStatus} colorMap={ACTIVE_MAP} /></td>
                                            <td>{rec.productFeatureUpdateReq === true ? 'TRUE' : 'FALSE'}</td>
                                            <td>{fmtDate(rec.createdAt)}</td>
                                            <td>{fmtDate(rec.updatedAt)}</td>
                                            <td>{rec.bcRegistrationApiStatus || '-'}</td>
                                            <td>{rec.featureApiStatus || '-'}</td>
                                            <td>
                                                <div className="remarks-cell">
                                                    <button 
                                                        className="remarks-search-btn"
                                                        onClick={() => {
                                                            setActiveRemarks(rec.remarks || {});
                                                            setShowRemarksModal(true);
                                                        }}
                                                    >
                                                        <Search size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="details-cell td-sticky-right">
                                                <button
                                                    className="three-dot-btn"
                                                    title="View Details"
                                                    onClick={() => onViewDetails(rec)}
                                                >
                                                    <MoreVertical size={18} />
                                                </button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination omitted for brevity, keeping existing logic */}
            <div className="table-pagination">
                <div className="entries-select">
                    Rows per page:
                    <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
                        {[5, 10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
                <span className="page-info">
                    {Math.min((page - 1) * perPage + 1, filtered.length)}–{Math.min(page * perPage, filtered.length)} of {filtered.length}
                </span>
                <button className="pg-btn" disabled={page === 1}          onClick={() => setPage(p => p - 1)}>‹</button>
                <button className="pg-btn" disabled={page >= totalPages}  onClick={() => setPage(p => p + 1)}>›</button>
            </div>

            {/* Remarks Modal Overlay */}
            {showRemarksModal && (
                <div className="remarks-modal-overlay" onClick={() => setShowRemarksModal(false)}>
                    <div className="remarks-modal-card" onClick={e => e.stopPropagation()}>
                        <div className="remarks-modal-header">
                            <h3>Remarks</h3>
                            <button className="remarks-close-btn" onClick={() => setShowRemarksModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="remarks-modal-body">
                            <div className="remarks-detail-row">
                                <span className="remarks-detail-label">Comments :</span>
                                <span className="remarks-detail-value">{activeRemarks.comments || '-'}</span>
                            </div>
                            <div className="remarks-detail-row">
                                <span className="remarks-detail-label">Description :</span>
                                <span className="remarks-detail-value">{activeRemarks.description || '-'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserListTable;
