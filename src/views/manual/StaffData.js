import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'

import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import Loader from '../../layout/loader'
import CIcon from '@coreui/icons-react'
import { cilBookmark, cilEnvelopeLetter, cilTouchApp } from '@coreui/icons'
import { getSecureApiData, postApiData, updateApiData } from '../../services/api'
function AddStaff() {
    const params = useParams()
    const userId = params.id
    const navigate = useNavigate()
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [userData, setUserData] = useState([]);

    const [errors, setErrors] = useState({});
    const [detailForm, setDetailForm] = useState({
        email: "",
        name: "",
        password: "",
        userId: "",
        createUser: false,
        editUser: false,
        deleteUser: false,
        kycStatus: false,
        withdrawStatus: false,
        frontendData: false,
        addPlan: false,
        deletePlan: false,
        editPlan: false,
        addPromo: false,
        deletePromo: false,
        editPromo: false,
        withdrawTerm: false,
        addNotification: false,
        deleteNotification: false,
        editNotification: false,
    });
    const booleanFields = [
        "createUser",
        "editUser",
        "deleteUser",
        "kycStatus",
        "withdrawStatus",
        "frontendData",
        "addPlan",
        "deletePlan",
        "editPlan",
        "addPromo",
        "deletePromo",
        "editPromo",
        "withdrawTerm",
        "addNotification",
        "deleteNotification",
        "editNotification",
    ];
    const handleCheckboxChange = (field) => (e) => {
        setDetailForm({ ...detailForm, [field]: e.target.checked });
    };
    useEffect(() => {
        if (sessionStorage.getItem('staffData')) {
            const data = JSON.parse(sessionStorage.getItem('staffData'))
            setDetailForm({ ...data, password: "" })
        }
    }, [sessionStorage.getItem('staffData')])


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (detailForm?.name === '' || detailForm.password == '' || detailForm?.email == '') {
            return toast.error('Please fill the required fields')
        }
        try {
            if (detailForm?._id) {
                const result = await updateApiData(`update-staff`, detailForm)
                if (result.success) {
                    sessionStorage.removeItem('staffId')
                    toast.success('Staff updated successfully')
                    navigate('/staff-list')
                } else {
                    toast.error(result.message);
                    setLoading(false); // Ensure loading is set to false on API error
                }
            }
            else {

                const result = await postApiData(`add-staff`, detailForm)
                if (result.success) {
                    toast.success('Staff created successfully')
                    navigate('/staff-list')
                } else {
                    toast.error(result.message);
                    setLoading(false); // Ensure loading is set to false on API error
                }
            }
        } catch (error) {

        }

    };
    useEffect(() => {
        return () => {
            sessionStorage.removeItem('staffData');
        };
    }, []);


    return (
        <>
            {loading ?
                <Loader /> :
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>Staff Data</h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Name <small className="text-danger">*</small></CFormLabel>
                                        <input className='form-control' required type="text" value={detailForm?.name}
                                            onChange={(e) => setDetailForm({ ...detailForm, name: e.target.value })} />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Email <small className="text-danger">*</small></CFormLabel>
                                        <input className='form-control' required type="email" value={detailForm?.email} onChange={(e) => setDetailForm({ ...detailForm, email: e.target.value })} />

                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Password <small className="text-danger">*</small></CFormLabel>
                                        <input className='form-control' required type="text" value={detailForm?.password} onChange={(e) => setDetailForm({ ...detailForm, password: e.target.value })} />

                                    </CCol>
                                    <h4 className='mt-3 mb-2'>Permissions</h4>
                                    {booleanFields.map((field) => (
                                        <CCol sm={3} className="mb-3 d-flex align-items-center gap-3" key={field}>
                                            <CFormLabel htmlFor={field} className="form-label text-capitalize">
                                                {field.replace(/([A-Z])/g, " $1")} {/* Converts camelCase to readable */}
                                            </CFormLabel>
                                            <input
                                                type="checkbox"
                                                className='form-check-input'
                                                id={field}
                                                checked={detailForm[field]}
                                                onChange={handleCheckboxChange(field)}
                                            />
                                        </CCol>
                                    ))}

                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => {
                                        sessionStorage.removeItem('staffData')
                                        navigate('/staff-list')
                                    }}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={(e) => handleSubmit(e)}> Save </CButton>
                                </div>
                            </form>
                        </div>

                    </div>


                </div>
            }
        </>

    )
}

export default AddStaff
