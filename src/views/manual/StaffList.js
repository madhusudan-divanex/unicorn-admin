import React, { useEffect, useRef, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { getApiData, getSecureApiData } from '../../services/api';


function StaffList() {
    const navigate = useNavigate()
    const [allUsers, setAllUsers] = useState([]);
    const [searchFilter, setSearchFilter] = useState('');
    const [filterUser, setFilterUser] = useState([]);
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    async function getAllUsers(page = 1) {
        const query = searchFilter
            ? `get-staff?page=${page}&limit=${limit}&search=${encodeURIComponent(searchFilter)}`
            : `get-staff?page=${page}&limit=${limit}`;
        const result = await getSecureApiData(query)
        if (result.success) {
            setAllUsers(result.userData);
            setFilterUser(result.userData)
            setCurrentPage(page);
            setTotalPages(result.totalPages);

        } else {
            
            setAllUsers([])
            toast.error(result.message);
        }

    }
    // useEffect(() => {
    //     const data = allUsers.filter(item =>
    //         item?.nickName?.toLowerCase().includes(searchFilter.toLowerCase()) ||
    //         item?.lastName?.toLowerCase().includes(searchFilter.toLowerCase()) ||
    //         item?.email?.toLowerCase().includes(searchFilter.toLowerCase())
    //     );

    //     setFilterUser(data);
    // }, [searchFilter, allUsers]);
    useEffect(() => {
        setTimeout(() => {
            getAllUsers()
        }, 800)
    }, [searchFilter])
    useEffect(()=>{
        if(localStorage.getItem('isOwner')!=="true"){
            navigate(-1)
        }
    },[])


    useEffect(() => {
        getAllUsers();

    }, []);
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllUsers(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllUsers(currentPage + 1);
        }
    };

    async function handleAction(id) {

        const res = await fetch(`${base_url}/user-account-action/${id}`, {
            method: 'get',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            
            getAllUsers()
            setTimeout(() => {
                setLoading(false)
            }, 2000)
        } else {
            toast.error(result.message);
        }
    }
    async function handleDelete(id) {
        const res = await fetch(`${base_url}/delete-staff/${id}`, {
            method: 'delete',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            getAllUsers()
            toast.success('User deleted')
        } else {
            toast.error(result.message);
        }
    }
     const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getSecureApiData('get-staff'); // Adjust path as needed
            
            if (result.success) {
                setCsvData(result.userData);

                // Trigger the CSV download
                setTimeout(() => {
                    csvLinkRef.current.link.click();
                },500);
            } else {
                toast.error("Failed to fetch all users");
            }
        } catch (error) {
            toast.error("Error exporting users");
            
        }
    };

    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid mt-4">
                    <div className="card my-4">
                        <div className="card-body  row ">
                            {/* <h4 className="card-title">User List</h4> */}
                            <div className='col-6 d-flex align-items-center'>
                                <h5 className='me-2'> Search-:</h5> <input type='text' placeholder='Enter email, lastname , nickname' className='form-control' value={searchFilter} onChange={(e) => setSearchFilter(e.target.value)} />
                            </div>
                            <div className='col-6 d-flex justify-content-between'>
                                <button onClick={() => navigate('/staff-data')} className="btn btn-primary text-white">
                                    Create Staff
                                </button>
                                <button className="btn btn-success text-white" onClick={handleExport}>
                                    Export To CSV
                                </button>
                                <CSVLink
                                    data={csvData}
                                    filename={"staff.csv"}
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
                                            <th>Sr. No.</th>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterUser?.length > 0 ? (
                                            filterUser?.map((item, key) => (
                                                <tr key={key}>
                                                    <td>{key+1}</td>

                                                    <td>{item?.name}</td>
                                                    <td>{item?.email}</td>

                                                    <td className='d-flex '>
                                                        <Link onClick={()=>sessionStorage.setItem('staffData',JSON.stringify(item))} to={`/staff-data`} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></Link>
                                                        <button type='button' onClick={() => handleDelete(item?._id)} className={`mx-1 btn btn-danger btn-sm text-white`}>
                                                            <CIcon icon={cilTrash} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="10" className="text-center">No users found</td>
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
        </div>
    )
}
export default StaffList