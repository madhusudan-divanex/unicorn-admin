import React, { useEffect, useRef, useState } from 'react'
// import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { getApiData, getSecureApiData, updateApiData } from '../../services/api'
import { CSVLink } from 'react-csv'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'

function Withdraw() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit, setIsEdit] = useState();
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const [allWithdraw, setAllWithdraw] = useState([])
    const [filterWithdraw, setFilterWithdraw] = useState([])
    const [searchFilter, setSearchFilter] = useState({ withdrawId: undefined, date: null, status: 'pending',type:"user" })
    const [withdrawData, setWithdrawData] = useState()
    const [depositData, setDepositeData] = useState()
    const [isView, setIsView] = useState(false)
    const [isDeposit, setIsDeposit] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;


    async function getAllWithdraw(page = 1) {
        setLoading(true)
        let query = `get-withdraw?page=${page}&limit=${limit}`;

        if (searchFilter.withdrawId?.trim()) {
            query += `&withdrawId=${searchFilter.withdrawId.trim()}`;
        }
        if (searchFilter.date?.trim()) {
            query += `&date=${searchFilter.date.trim()}`;
        }
        if (searchFilter.status?.trim()) {
            query += `&status=${searchFilter.status.trim()}`;
        }
        if (searchFilter.type?.trim()) {
            query += `&type=${searchFilter.type.trim()}`;
        }
        try {
            
            const result = await getSecureApiData(query);
            
            if (result.success) {
                setAllWithdraw(result.allWithdraw);
                setFilterWithdraw(result.allWithdraw);
                setCurrentPage(page);
                setTotalPages(result.totalPages);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            
        }finally{
            setLoading(false)
        }
    }


    useEffect(() => {
        getAllWithdraw();
    }, []);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllWithdraw(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllWithdraw(currentPage + 1);
        }
    };

    async function handleView(item) {
        setWithdrawData(item)
        setIsDeposit(false)
        setIsView(true)
    }
    useEffect(() => {
        setTimeout(() => {
            getAllWithdraw()
        }, 500)
    }, [searchFilter]);

    const handleAction = async (e) => {
        e.preventDefault()
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('withdrawStatus')) {
                toast.error("Permission denied");
                return;
            }
        }
        const data = { withdrawId: withdrawData._id, status: withdrawData.status, comments: withdrawData.comments }
        try {
            const result = await updateApiData('withdraw-action', data)
            if (result.success) {
                getAllWithdraw()
                toast.success('Withdraw action success')
            }
            setIsView(false)
        } catch (error) {
            toast.error(error.message)
        }
    }
    const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getApiData('get-withdraw');
            if (result.success) {
                // Transform the data here
                const transformedData = result.allWithdraw.map((tx, key) => ({
                    id: key + 1,
                    username: tx?.userId?.nickName || '',
                    amount: tx?.amount || '',
                    ifsc: tx?.ifsc || '',
                    holderName: tx?.holderName || '',
                    bankName: tx?.bankName || '',
                    method: tx?.method || '',
                    upiId: tx?.upiId || '',
                    status: tx?.status || '',
                    createdAt: new Date(tx?.createdAt).toLocaleString() || ''
                }));

                setCsvData(transformedData);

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

    const exportData = csvData?.map((tx, key) => ({
        id: key + 1,
        username: tx?.userId?.nickName || '',
        amount: tx?.amount || '',
        ifsc: tx?.ifsc || '',
        holderName: tx?.holderName || '',
        bankName: tx?.bankName || '',
        method: tx?.method || '',
        status: tx?.status || '',
        createdAt: new Date(tx?.createdAt).toLocaleString() || ''
    }));
    return (
        <>{loading ? <Loader /> :
            isView ?
                <div className="card mb-5 user-info">
                    <div className="card-body">
                        <div className='d-flex justify-content-between'>
                            <h5>Withdraw Detail </h5>
                        </div>
                        <form onSubmit={handleAction}>
                            <CRow className="mb-3">
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> User Nick Name</CFormLabel>
                                    <CFormInput type="text" value={withdrawData?.userId?.nickName} readOnly />
                                </CCol>
                                {withdrawData?.method === 'bank' &&
                                    <>
                                        <CCol sm={6} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Account Holder Name</CFormLabel>
                                            <CFormInput type="text" value={withdrawData?.holderName} readOnly />
                                        </CCol>
                                        <CCol sm={6} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> Account Number</CFormLabel>
                                            <CFormInput type="text" value={withdrawData?.accountNumber} readOnly />
                                        </CCol>
                                        <CCol sm={6} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label"> IFSC</CFormLabel>
                                            <CFormInput type="text" value={withdrawData?.ifscCode} readOnly />
                                        </CCol>
                                    </>}
                                {withdrawData?.method == 'upi' &&
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Upi Id</CFormLabel>
                                        <CFormInput type="text" value={withdrawData?.upiId} readOnly />
                                    </CCol>
                                }
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> Amount</CFormLabel>
                                    <CFormInput type="text" value={withdrawData?.amount} readOnly />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> Currency</CFormLabel>
                                    <CFormInput type="text" className="text-uppercase" value={withdrawData?.currency} readOnly />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label">Net Amount</CFormLabel>
                                    <CFormInput type="text" value={withdrawData?.netAmount} readOnly />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> Method</CFormLabel>
                                    <CFormInput type="text" value={withdrawData?.method} readOnly />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                    <CFormSelect type="text" value={withdrawData?.status} onChange={(e) => setWithdrawData({ ...withdrawData, status: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="pending">Pending</option>
                                        <option value="approve">Approve</option>
                                        <option value="reject">Reject</option>
                                        <option value="complete">Completed</option>
                                    </CFormSelect>
                                </CCol>
                                <CCol sm={12} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label"> Comment</CFormLabel>
                                    <CFormInput type="text" value={withdrawData?.comments} onChange={(e) => setWithdrawData({ ...withdrawData, comments: e.target.value })} />
                                </CCol>
                            </CRow>
                            <div className='d-flex justify-content-between'>
                                <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                <CButton type='suybmit' className='btn btn-primary' >Save</CButton>
                            </div>
                        </form>
                    </div>

                </div>
                :
                <div className="container-fluid mt-4">
                    <div className='card my-4'>
                        <div className='card-body d-flex flex-wrap gap-3 justify-content-between'>
                            <div className='d-flex  align-items-center'>
                                <h5 className='me-2'> Search-:</h5>
                                <input type='text' placeholder='Enter id' className='form-control' value={searchFilter.withdrawId} onChange={(e) => setSearchFilter({ ...searchFilter, withdrawId: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Date-:</h5>
                                <input type='date' placeholder='' className='form-control' value={searchFilter.date} onChange={(e) => setSearchFilter({ ...searchFilter, date: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Status-:</h5>
                                <select className='form-select' value={searchFilter.status} onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}>
                                    <option value=''>All</option>
                                    <option value='approve'>Approve</option>
                                    <option value='pending'>Pending</option>
                                    <option value='reject'>Reject</option>
                                    <option value='complete'>Complete</option>
                                </select>
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Type-:</h5>
                                <select className='form-select' value={searchFilter.type} onChange={(e) => setSearchFilter({ ...searchFilter, type: e.target.value })}>
                                    <option value=''>All</option>
                                    <option value='user'>User</option>
                                    <option value='affiliate'>Affiliate</option>
                                    {/* <option value='reject'>Reject</option>
                                    <option value='complete'>Complete</option> */}
                                </select>
                            </div>
                            <div className='d-flex align-items-center'>
                                <button className="btn btn-success text-white" onClick={handleExport}>
                                    Export to CSV
                                </button>
                                <CSVLink
                                    data={csvData}
                                    filename={"all-withdraws.csv"}
                                    className="d-none"
                                    ref={csvLinkRef}
                                    target="_blank"
                                />

                                {/* <CSVLink className="btn btn-success text-white" data={csvData} filename={"withdraw.csv"}>
                                    Export to CSV
                                </CSVLink> */}
                            </div>
                        </div>
                    </div>
                    <div className="card my-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Total Withdraw</h4>
                            <button className="btn btn-primary" type="button" >
                                {allWithdraw.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Nick Name</th>
                                            <th scope="col">Amount </th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterWithdraw.length > 0 ? (
                                            filterWithdraw.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{(currentPage - 1) * limit + key + 1}</td>

                                                    <td className=''>{item?.userId?.nickName}</td>
                                                    <td className='text-capitalize'>{item?.currency == 'inr' ? '₹' : '$'} {item?.amount}</td>
                                                    <td >{new Date(item?.createdAt)?.toLocaleString()}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                    <td>
                                                        <button type='button' onClick={() => handleView(item)} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></button>

                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Withdraw found</td>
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

export default Withdraw