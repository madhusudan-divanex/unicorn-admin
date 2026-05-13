import React, { useEffect, useRef, useState } from 'react'
// import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { getSecureApiData, updateApiData } from '../../services/api'
import { CSVLink } from 'react-csv'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'

function AuditLogs() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit, setIsEdit] = useState();
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const [allAudit, setAllAudit] = useState([])
    const [filterAudit, setFilterAudit] = useState([])
    const [searchFilter, setSearchFilter] = useState({ title: '', date: null, status: '' })
    const [auditData, setAuditData] = useState()
    const [depositData, setDepositeData] = useState()
    const [isView, setIsView] = useState(false)
    const [isDeposit, setIsDeposit] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;


    async function getAllAudit(page = 1) {
        const result = await getSecureApiData(`audit-log?page=${page}&limit=${limit}`);
        if (result.success) {
            setAllAudit(result.auditData);
            setFilterAudit(result.auditData);
            setCurrentPage(page);
            setTotalPages(result.totalPages);
        } else {
            toast.error(result.message);
        }
    }

    useEffect(() => {
        getAllAudit();
    }, []);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllAudit(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllAudit(currentPage + 1);
        }
    };

    async function handleView(item) {
        setAuditData(item)
        setIsDeposit(false)
        setIsView(true)
    }

    const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getSecureApiData('audit-log');
            if (result.success) {
                setCsvData(result.auditData);
                setTimeout(() => {
                    csvLinkRef.current.link.click();
                }, 500);
            } else {
                toast.error("Failed to fetch all users");
            }
        } catch (error) {
            toast.error("Error exporting users");
            
        }
    };

    const exportData = csvData?.map((tx, key) => ({
        id: key + 1,
        title: tx?.title || '',
        description: tx?.description || '',
        action: tx?.action || '',
        createdAt: new Date(tx?.createdAt).toLocaleString() || ''
    }));

    return (
        <>{loading ? <Loader /> :

            <div className="container-fluid mt-4">
                {/* <div className='card my-4'>
                        <div className='card-body d-flex flex-wrap gap-3 justify-content-between'>
                            <div className='d-flex  align-items-center'>
                                <h5 className='me-2'> Search-:</h5>
                                <input type='text' placeholder='Enter title' className='form-control' value={searchFilter.title} onChange={(e) => setSearchFilter({ ...searchFilter, title: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Date-:</h5>
                                <input type='date' placeholder='' className='form-control' value={searchFilter.date} onChange={(e) => setSearchFilter({ ...searchFilter, date: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Type-:</h5>
                                <select className='form-select' value={searchFilter.status} onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}>
                                    <option value=''>All</option>
                                    <option value='Create'>Create</option>
                                    <option value='Update'>Update</option>
                                    <option value='Delete'>Delete</option>
                                </select>
                            </div>
                            <div className='d-flex align-items-center'>
                                <CSVLink className="btn btn-success text-white" data={csvData} filename={"audit.csv"}>
                                    Export to CSV
                                </CSVLink>
                            </div>
                        </div>
                    </div> */}
                <div className="card my-4">
                    <div className="card-header d-flex justify-content-between">
                        <h4 className="card-title">Total Audit</h4>
                        <div className='d-flex gap-3'>
                            <button className="btn btn-primary" type="button" >
                                {allAudit.length}
                            </button>
                            <button className="btn btn-success text-white" onClick={handleExport}>
                                Export to CSV
                            </button>
                            <CSVLink
                                data={csvData}
                                filename={"audit-data.csv"}
                                className="d-none"
                                ref={csvLinkRef}
                                target="_blank"
                            />

                            {/* <CSVLink className="btn btn-success text-white" data={csvData} filename={"audit.csv"}>
                                Export to CSV
                            </CSVLink> */}

                        </div>
                    </div>
                    <div className="card-body">
                        <div className="table table-responsive">
                            <table className="table table-bordered ">
                                <thead>
                                    <tr>
                                        <th scope="col">ID</th>
                                        <th scope="col">Title</th>
                                        <th scope="col">Description </th>
                                        <th scope="col">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filterAudit.length > 0 ? (
                                        filterAudit.map((item, key) => (
                                            <tr key={key}>
                                                <td scope="row">{(currentPage - 1) * limit + key + 1}</td>

                                                <td className=''>{item?.title}</td>
                                                <td className=''>{item?.description}</td>
                                                <td >{new Date(item?.createdAt)?.toLocaleString()}</td>

                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6">No Audit found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className='d-flex justify-content-between'>
                            <button className='btn btn-outline-secondary' onClick={handlePrevPage} disabled={currentPage === 1}>
                                Previous
                            </button>
                            <span className='text-white'> Page {currentPage} of {totalPages} </span>
                            <button className='btn btn-outline-primary' onClick={handleNextPage} disabled={currentPage === totalPages}>
                                Next
                            </button>
                        </div>
                    </div>
                </div>

            </div>

        }
        </>
    )
}

export default AuditLogs