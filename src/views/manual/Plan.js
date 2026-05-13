import React, { useEffect, useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';
import { base_url } from '../../baseUrl';
import WidgetsDropdown from '../widgets/WidgetsDropdown';
import { toast } from 'react-toastify';
import CIcon from '@coreui/icons-react'
import {
    cilTrash,
    cilPencil,
} from '@coreui/icons'
import {
    CRow, CCol, CFormLabel, CFormInput, CFormSelect, CButton
} from '@coreui/react';
import Loader from '../../layout/loader';
import { deleteApiData, getApiData, getSecureApiData } from '../../services/api';

const colors = ["bg-danger", "bg-info", "bg-warning", "bg-primary", "bg-secondary", "bg-success"]; // Add more if needed

function Plan() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [allLevel, setAllLevel] = useState([])
    const [levels, setLevels] = useState([])
    const [loading, setLoading] = useState(false)
    const [totalUsers, setTotalUsers] = useState(0)
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        deposit: '',
        rateOfReturn: '',
        commissionDiscount: '',
        fundsWithdraw: '',
        maxTradeAmount: { ft: '', fx: '' },
        maxOpenPosition: { ft: '', fx: '' },
    });
    async function getAllLevel() {
        try {
            const result = await getApiData(`get-level`)
            if (result.success) {
                
                setAllLevel(result.allLevel)


            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error)
        }
    }
    async function getUsersLevel() {
        try {
            const result = await getSecureApiData(`get-users-level`)
            if (result.success) {
                
                setLevels(result?.levelsWithUsers)
                setTotalUsers(result.totalUsers)

            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error)
        }
    }

    async function deleteLevel(id) {
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('deletePlan')) {
                toast.error("Permission denied");
                return;
            }
        }
        // setLoading(true)
        try {
            const result = await deleteApiData(`delete-level/${id}`)
            if (result.success) {
                toast.success('Level Deleted')
                
                getAllLevel()
                setLoading(false)

            } else {
                toast.error(result.message);
            }
        } catch (error) {
            
        }
    }


    function handleEdit(item) {
        localStorage.setItem('planData', JSON.stringify(item))
    }
    useEffect(() => {
        getAllLevel();
        getUsersLevel()
    }, []);



    return (
        <div className="container-fluid mt-4">
            {loading ? <Loader /> :
                <>
                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title">Level Overview</h4>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {levels.map((level, idx) => (
                                    <div className="col-sm-3" key={level.name}>
                                        {/* <div className="card" onClick={() => navigate(`/dashboard/plan/${level.name}`)} style={{ cursor: 'pointer' }}> */}
                                        <div className="card">
                                            <div className={`card-body ${colors[idx % colors.length]}`}>
                                                <h2 className="text-white">{level?.levelName}</h2>
                                                <p className="text-white">{level?.userCount} Users </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Total users card */}
                                <div className="col-sm-3">
                                    <div className="card">
                                        <div className="card-body bg-success">
                                            <h2 className="text-white">{totalUsers}</h2>
                                            <p className="text-white">Total Users</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                    <div className="card mt-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Total Level</h4>
                            <button className="btn btn-primary" type="button" onClick={() => {
                                localStorage.removeItem('planData')
                                navigate('/plan-info')
                            }}>
                                Create Level
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Deposit</th>
                                            <th scope="col">Funds Withdraw</th>
                                            <th scope="col">Rate of Return</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allLevel?.length > 0 ? (
                                            allLevel?.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td>{item?.name}</td>
                                                    <td>{item?.deposit}</td>
                                                    <td>{item?.fundsWithdraw}</td>
                                                    <td>{item?.rateOfReturn}</td>
                                                    <td>
                                                        <Link to='/plan-info' className="btn btn-secondary btn-sm text-white mx-1" onClick={() => handleEdit(item)} ><CIcon icon={cilPencil} /></Link>
                                                        <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteLevel(item._id)}><CIcon icon={cilTrash} /></button></td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Plan found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </>
            }
        </div >
    );
}

export default Plan;
