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
import { deleteApiData, getApiData, getSecureApiData } from '../../services/api';
function Contact() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [contactData,setContactData]=useState({})
    const [isView, setIsView] = useState(false)
    const navigate = useNavigate();
    const [allQuery, setAllQuery] = useState([])
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    async function getAllContact(page = 1) {
        const result = await getSecureApiData(`contact-query?page=${page}&limit=${limit}`)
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
        getAllContact();
    }, []);
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllContact(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllContact(currentPage + 1);
        }
    };

    function detailReport(item) {
        setContactData(item)
        setIsView(true)       
    }
    async function deleteReport(id) {        
        try {
            const result = await deleteApiData(`delete-contact-query/${id}`);
            if (result.success) {
                toast.success(" Report deleted successfully")
                getAllContact()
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
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>Contact Detail </h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">  Name</CFormLabel>
                                        <CFormInput type="text" value={contactData?.name} readOnly />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Email</CFormLabel>
                                        <CFormInput type="text" value={contactData?.email} readOnly />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Message</CFormLabel>
                                        <CFormTextarea type="text" rows={5} value={contactData?.message} readOnly />
                                    </CCol>
                                     <CCol sm={12} className="mb-3 d-flex flex-column">
                                        <CFormLabel htmlFor="title" className="form-label"> Image</CFormLabel>
                                        <img src={`${base_url}/${contactData?.image}`} style={{width:'300px',height:'300px'}} />
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Date</CFormLabel>
                                        <CFormInput type="date" value={contactData?.createdAt ? new Date(contactData?.createdAt).toISOString().split('T')[0] : ''} readOnly />
                                    </CCol>
                               
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                    {/* <CButton type='button' className='btn btn-primary' onClick={() => navigate(`/user-info/${depositData?.userId?._id}`)}>View User</CButton> */}
                                </div>
                            </form>
                        </div>

                    </div> :
                    <div className="card">
                        <div className="card-header">
                            <h5 class="card-title ">Contact</h5>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Email</th>
                                            <th scope="col">Image</th>
                                            <th scope="col">Posted Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allQuery?.length > 0 ? (
                                            allQuery?.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td>{item?.name}</td>
                                                    <td>{item?.email}</td>
                                                    <td><img src={`${base_url}/${item.image}`} style={{ width: '120px', height: '50px' }} alt="" srcset="" />
                                                    </td>
                                                    <td>{new Date(item.createdAt)?.toLocaleString()}</td>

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
                                                        <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteReport(item._id)} ><CIcon icon={cilTrash} /></button>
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
            }
        </div>
    )
}

export default Contact
