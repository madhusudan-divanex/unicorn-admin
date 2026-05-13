import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
    cilTrash,
    cilInfo,
} from '@coreui/icons'
import Loader from '../../layout/loader';
import { deleteApiData, getApiData, getSecureApiData, postApiData } from '../../services/api';
function Help() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [contactData,setHelpData]=useState({})
    const [isView, setIsView] = useState(false)
    const navigate = useNavigate();
    const [allQuery, setAllQuery] = useState([])
    const [requestForm,setRequestForm]=useState({requestId:undefined,status:''})
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    async function getAllHelp(page = 1) {
        const result = await getSecureApiData(`get-all-user-request?page=${page}&limit=${limit}`)
        if (result.success) {
            
            setAllQuery(result.requestData);
            // setFilterUser(result.userData)
            setCurrentPage(page);
            setTotalPages(result.totalPages);

        } else {
            
            setAllQuery([])
            toast.error(result.message);
        }

    }
    useEffect(() => {
        getAllHelp();
    }, []);
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllHelp(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllHelp(currentPage + 1);
        }
    };

    function detailReport(item) {
        setRequestForm({requestId:item._id,status:item.status})
        setHelpData(item)
        setIsView(true)
       
    }
    async function updateStatus(e) {        
        e.preventDefault()
        try {
            const result = await postApiData(`request-action`,requestForm);
            if (result.success) {
                getAllHelp()
                setIsView(false)
                toast.success("Report action successfully")
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            
            
        }

    }
    return (
        <div className="container-fluid">
            {loading ? <Loader /> :
                isView ?
                    <div className="card mb-5 user-info">
                            <div className='card-header'>
                            <div className='d-flex justify-content-between'>
                                <h5>Request Detail </h5>
                                <button type='button' className='btn btn-primary' onClick={()=>navigate(`/user-info/${contactData?.userId?._id}`)}>View User</button>
                            </div>
                            </div>
                        <div className="card-body">
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">  Name</CFormLabel>
                                        <CFormInput type="text" value={contactData?.userId?.nickName} readOnly />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Email</CFormLabel>
                                        <CFormInput type="text" value={contactData?.userId?.email} readOnly />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Date</CFormLabel>
                                        <CFormInput type="date" value={contactData?.createdAt ? new Date(contactData?.createdAt).toISOString().split('T')[0] : ''} readOnly />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Message</CFormLabel>
                                        <CFormTextarea type="text" rows={5} value={contactData?.issue} readOnly />
                                    </CCol>
                                     <CCol sm={12} className="mb-3 d-flex flex-column">
                                        <CFormLabel htmlFor="title" className="form-label"> Image</CFormLabel>
                                        <img src={`${base_url}/${contactData?.attachment}`} style={{width:'500px',height:'300px'}} />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                        <CFormSelect value={requestForm?.status} onChange={(e)=>setRequestForm({...requestForm,status:e.target.value})} >
                                            <option value="">Select</option>
                                            <option value="pending">Pending</option>
                                            <option value="solve">Solve</option>
                                            <option value="reject">Reject</option>
                                        </CFormSelect>
                                    </CCol>
                               
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={(e) => updateStatus(e)}>Update Staus</CButton>
                                </div>
                            </form>
                        </div>

                    </div> :
                    <div className="card">
                        <div className="card-header">
                            <h5 class="card-title">Support & Help</h5>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">issue</th>
                                            <th scope="col">Message</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allQuery?.length > 0 ? (
                                            allQuery?.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td>{item?.userId?.nickName}</td>
                                                    <td>{item?.issue}</td>
                                                    <td><img src={`${base_url}/${item.attachment}`} style={{ width: '120px', height: '50px' }} alt="" srcset="" />
                                                    </td>
                                                    <td>{item.status}</td>

                                                    <td>
                                                        <Link
                                                            // to="#"
                                                            onClick={(e) => {
                                                                e.preventDefault(); // <-- Prevent native <a> tag behavior
                                                                detailReport(item);
                                                            }}
                                                            className='btn btn-info btn-sm text-white mx-1'
                                                        >
                                                            <CIcon icon={cilInfo} />
                                                        </Link>
                                                        {/* <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteReport(item._id)} ><CIcon icon={cilTrash} /></button> */}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No reports found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                                <div className=' d-flex justify-content-between'>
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
            }
        </div>
    )
}

export default Help
