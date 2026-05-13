import React, { useEffect, useRef, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { getApiData, getSecureApiData } from '../../services/api';


function UserList() {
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
            ? `get-users?page=${page}&limit=${limit}&search=${encodeURIComponent(searchFilter)}`
            : `get-users?page=${page}&limit=${limit}`;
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
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('deleteUser')) {
                toast.error("Permission denied");
                return;
            }
        }
        try {

            const res = await fetch(`${base_url}/admin/delete-user/${id}`, {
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
        } catch (error) {

        }
    }
    const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getSecureApiData('get-users'); // Adjust path as needed

            if (result.success) {
                setCsvData(result.userData);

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

    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid mt-4">
                    <div className="card my-4">
                        <div className="card-body  row ">
                            {/* <h4 className="card-title">User List</h4> */}
                            <div className='col-6 d-flex align-items-center'>
                                <h5 className='me-2'> Search-:</h5> <input type='text' placeholder='Enter email, lastname , nickname' className='form-control' value={searchFilter} onChange={(e) => setSearchFilter(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            getAllUsers();
                                        }
                                    }} />
                            </div>
                            <div className='col-6 d-flex justify-content-between'>
                                <button onClick={() => navigate('/create-user')} className="btn btn-primary text-white">
                                    Create User
                                </button>
                                <button className="btn btn-success text-white" onClick={handleExport}>
                                    Export To CSV
                                </button>
                                <CSVLink
                                    data={csvData}
                                    filename={"all-users.csv"}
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
                                            <th>Live Amount</th>
                                            <th>Demo Amount</th>
                                            <th>Mobile Number </th>
                                            <th>DOB</th>
                                            <th>Status </th>
                                            <th>Action </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterUser?.length > 0 ? (
                                            filterUser?.map((item, key) => (
                                                <tr key={key}>
                                                    <td>{item?.nickName}</td>
                                                    <td>{item?.email}</td>
                                                    <td className='text-uppercase'>{item?.currency} {item?.liveAmount?.toFixed(2)}</td>
                                                    <td className='text-uppercase'>{item?.currency} {item?.demoAmount?.toFixed(2)}</td>

                                                    <td>{item?.phone || ''}</td>
                                                    <td>{new Date(item?.dob).toLocaleDateString() || "N/A"}</td>
                                                    <td className='text-capitalize'>
                                                        {/* <button type='button' onClick={() => handleAction(item?._id)} className={` text-capitalize mx-1 btn btn-${item?.status === "active" ? "success" : "danger"} btn-sm text-white`}> */}
                                                        {item?.status}
                                                        {/* </button> */}
                                                    </td>
                                                    <td className='d-flex '>
                                                        <Link to={`/user-info/${item._id}`} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></Link>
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
export default UserList