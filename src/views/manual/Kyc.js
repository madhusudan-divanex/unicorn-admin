import React, { useEffect, useRef, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { getApiData, getSecureApiData, postApiData } from '../../services/api';
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'


function Kyc() {
    const navigate = useNavigate()
    const [allKycs, setAllKycs] = useState([]);
    const [searchFilter, setSearchFilter] = useState({ text: '', status: '' });
    const [filterKyc, setFilterKyc] = useState([]);
    const [kycForm, setKycForm] = useState()
    const token = JSON.parse(localStorage.getItem('token'))
    const [kycView, setKycView] = useState(false)
    const [loading, setLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    async function getAllKycs(page = 1) {
        const query = `get-kyc?page=${page}&limit=${limit}&search=${searchFilter.text}&status=${searchFilter.status}`

        const result = await getSecureApiData(query)
        if (result.success) {
            
            setAllKycs(result.kycData);
            setFilterKyc(result.kycData)
            setCurrentPage(page);
            setTotalPages(result.totalPages);

        } else {
            
            setAllKycs([])
            toast.error(result.message);
        }

    }
    useEffect(() => {
        getAllKycs()
    }, [searchFilter]);
    useEffect(() => {
        setTimeout(() => {
            getAllKycs()
        }, 700)
    }, [searchFilter])


    useEffect(() => {
        getAllKycs();

    }, []);
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllKycs(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllKycs(currentPage + 1);
        }
    };

    async function updateKycStatus() {
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('kycStatus')) {
                toast.error("Permission denied");
                return;
            }
        }
        const data = { kycId: kycForm._id, status: kycForm.status }
        try {
            const result = await postApiData('kyc-action', data)
            if (result.success) {
                toast.success("Kyc updated")
                
                getAllKycs()

            } else {
                toast.error(result.message);

            }
        } catch (error) {
        }
    }
    const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getSecureApiData('get-kyc');

            if (result.success) {
                setCsvData(result.kycData);

                // Trigger the CSV download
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

    const exportData = csvData.map((item) => ({
        _id: item._id,
        userId: item.userId?._id || '', // Or userId: item.userId?.email or .nickName
        nickName: item.userId?.nickName || '',
        userAadhar: item?.userId?.aadhar || '',
        type: item.type,
        document: item.document,
        status: item.status,
        createdAt: item.createdAt?.split('T')[0],
        updatedAt: item.updatedAt?.split('T')[0],
    }));

    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid mt-4">
                    {kycView ?
                        <div className="card mb-5 user-info">
                            <div className='card-header d-flex justify-content-between'>
                                <h5>Kyc Detail </h5>
                            </div>
                            <div className="card-body">
                                <form>
                                    <CRow className="mb-3">
                                        <CCol lg={6} sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Nick Name</CFormLabel>
                                            <CFormInput type="text" value={kycForm?.userId?.nickName} readOnly />
                                        </CCol>
                                        <CCol lg={6} sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Email</CFormLabel>
                                            <CFormInput type="text" value={kycForm?.userId?.email} readOnly />
                                        </CCol>
                                        <CCol lg={6} sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Type</CFormLabel>
                                            <CFormInput type="text" value={kycForm?.type} readOnly />
                                        </CCol>
                                        <CCol lg={6} sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Date</CFormLabel>
                                            <CFormInput type="date" value={kycForm?.createdAt ? new Date(kycForm?.createdAt).toISOString().split('T')[0] : ''} readOnly />
                                        </CCol>
                                        <CCol sm={12} className="mb-3 d-flex flex-column">
                                            <CFormLabel htmlFor="title" className="form-label"> Image</CFormLabel>
                                            <img src={`${base_url}/${kycForm?.document}`} style={{ width: '450px', height: '300px' }} />
                                        </CCol>
                                        <CCol sm={12} lg={6} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                            <CFormSelect type="text" value={kycForm?.status} onChange={(e) => setKycForm({ ...kycForm, status: e.target.value })}>
                                                <option value="">Select</option>
                                                <option value="pending">Pending</option>
                                                <option value="verify">Verify</option>
                                                <option value="reject">Reject</option>
                                            </CFormSelect>
                                        </CCol>
                                        <CCol sm={12} lg={6} className="mb-3 d-flex align-items-end">
                                            <CButton type='button' className='btn btn-success text-white ' onClick={updateKycStatus}>Update Status</CButton>

                                        </CCol>

                                    </CRow>
                                    <div className='d-flex justify-content-between'>
                                        <CButton type='button' className='btn btn-secondary' onClick={() => setKycView(false)}> Close </CButton>
                                        <CButton type='button' className='btn btn-primary' onClick={() => navigate(`/user-info/${kycForm?.userId?._id}`)}>View User</CButton>
                                    </div>
                                </form>
                            </div>

                        </div>
                        : <>
                            <div className="card my-4">
                                <div className="card-body  row ">
                                    {/* <h4 className="card-title">Kyc List</h4> */}
                                    <div className='col-4 d-flex align-items-center'>
                                        <h5 className='me-2'> Search-:</h5> <input type='text' placeholder='Enter user email,  nickname' className='form-control' value={searchFilter?.text} onChange={(e) => setSearchFilter({ ...searchFilter, text: e.target.value })} />
                                    </div>
                                    <div className='col-4 d-flex align-items-center'>
                                        <h5 className='me-2'> Status-:</h5>
                                        <select className='form-select' value={searchFilter.status} onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}>
                                            <option value=''>All</option>
                                            <option value='pending'>Pending</option>
                                            <option value='verify'>Verify</option>
                                            <option value='reject'>Reject</option>
                                        </select>
                                    </div>
                                    <div className='col-4 d-flex justify-content-between'>
                                        <button className="btn btn-success text-white" onClick={handleExport}>
                                            Export to CSV
                                        </button>
                                        <CSVLink
                                            data={exportData}
                                            filename={"all-kycs.csv"}
                                            className="d-none"
                                            ref={csvLinkRef}
                                            target="_blank"
                                        />

                                    </div>

                                </div>
                            </div>
                            <div className='card my-4'>
                                <div className="card-body">
                                    <div className="table table-responsive">
                                        <table className="table table-bordered ">
                                            <thead>
                                                <tr>
                                                    <th>Nick Name</th>
                                                    <th>Email</th>
                                                    <th>Type</th>
                                                    <th>Create</th>
                                                    <th>Status </th>
                                                    <th>Action </th>

                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filterKyc?.length > 0 ? (
                                                    filterKyc?.map((item, key) => (
                                                        <tr key={key}>
                                                            <td>{item?.userId?.nickName}</td>
                                                            <td>{item?.userId.email}</td>
                                                            <td>{item?.type}</td>
                                                            <td>{new Date(item?.createdAt).toLocaleDateString() || "N/A"}</td>
                                                            <td className='text-capitalize'>
                                                                {/* <button type='button' onClick={() => handleAction(item?._id)} className={` text-capitalize mx-1 btn btn-${item?.status === "active" ? "success" : "danger"} btn-sm text-white`}> */}
                                                                {item?.status}
                                                                {/* </button> */}
                                                            </td>
                                                            <td className='d-flex '>
                                                                <button type="button" onClick={() => {
                                                                    setKycForm(item)
                                                                    setKycView(true)
                                                                }} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></button>
                                                                {/* <button type='button' onClick={() => handleDelete(item?._id)} className={`mx-1 btn btn-danger btn-sm text-white`}>
                                                            <CIcon icon={cilTrash} />
                                                        </button> */}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="10" className="text-center">No kycs found</td>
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
                        </>}
                </div>
            }
        </div>
    )
}
export default Kyc