import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'

import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import Loader from '../../layout/loader'
import CIcon from '@coreui/icons-react'
import { cilBookmark, cilEnvelopeLetter, cilTouchApp } from '@coreui/icons'
import { getSecureApiData, postApiData, updateApiData } from '../../services/api'
function AddUser() {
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
        nickName: "",
        userPhoto: null,
        isKycVerify: false,
        lastNme: "",
        phone: "",
        liveAmount: null,
        demoAmount: null,
        country: "",
        status: '',
        currency: "",
        photo: "",
        address: "",
        dob: "",
        aadhar: "",
        userId: "",
    });


    const handleSubmit = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('createUser')) {
                toast.error("Permission denied");
                return;
            }
        }
        const newErrors = {};
        const requiredFields = [
            "email",
            "lastName",
            "nickName",
            "phone",
            "status",
            "currency",
            "password",
            "country",
            "address",
            "aadhar",
            "liveAmount",
            "demoAmount",
            "dob",
            // "marital_status"
        ];

        for (const key of requiredFields) {
            if (detailForm[key] === "" || detailForm[key] === null || detailForm[key] === undefined) {
                if (key === "dob" && detailForm[key] === null) {
                    newErrors[key] = `Please fill in the date of birth`;
                } else {
                    newErrors[key] = `Please fill in the ${key.replace(/_/g, " ")}`;
                }
            }
        }
        if (detailForm.phone && detailForm.phone.length < 5) { // Example check
            newErrors.phone = "Phone number is too short";
        }
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) {
            toast.error("Please fill in all required fields correctly.");
            return;
        }
        const sanitizedForm = {
            ...detailForm,
            dob: detailForm.dob ? new Date(detailForm.dob).toISOString() : '',
        };
        const data = new FormData()
        data.append('email', detailForm.email)
        data.append('lastName', detailForm.lastName)
        data.append('nickName', detailForm.nickName)
        data.append('isKycVerify', detailForm.isKycVerify)
        data.append('address', detailForm.address)
        data.append('aadhar', detailForm.aadhar)
        data.append('password', detailForm.password)
        data.append('phone', detailForm.phone)
        data.append('liveAmount', detailForm.liveAmount)
        data.append('demoAmount', detailForm.demoAmount)
        data.append('dob', sanitizedForm.dob)
        data.append('status', detailForm.status)
        data.append('country', detailForm.country)
        data.append('currency', detailForm.currency)
        if (detailForm.photo) {
            data.append('photo', detailForm.photo)
        }
        data.append('userId', userId)
        const result = await postApiData(`create-user`, data)
        if (result.success) {
            toast.success('User created successfully')
            navigate('/user-list')
        } else {
            toast.error(result.message);
            setLoading(false); // Ensure loading is set to false on API error
        }

    };



    return (
        <>
            {loading ?
                <Loader /> :
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>User Data</h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Last Name <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="text" value={detailForm?.lastName} onChange={(e) => setDetailForm({ ...detailForm, lastName: e.target.value })} />
                                        {errors.lastName && <small className="text-danger">{errors.lastName}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Nick Name <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="text" value={detailForm?.nickName} onChange={(e) => setDetailForm({ ...detailForm, nickName: e.target.value })} />
                                        {errors.nickName && <small className="text-danger">{errors.nickName}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Phone Number <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" value={detailForm?.phone} onChange={(e) => setDetailForm({ ...detailForm, phone: e.target.value })} />
                                        {errors.phone && <small className="text-danger">{errors.phone}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Email <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="email" value={detailForm?.email} onChange={(e) => setDetailForm({ ...detailForm, email: e.target.value })} />
                                        {errors.email && <small className="text-danger">{errors.email}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Currency<small className="text-danger">*</small></CFormLabel>

                                        <CFormSelect aria-label="current currency" value={detailForm?.currency} onChange={(e) => setDetailForm({ ...detailForm, currency: e.target.value })}>
                                            <option value=''>Select</option>
                                            <option value='usd'>USD</option>
                                            <option value="inr">INR</option>
                                            {/* <option value="aed">AED</option>
                                            <option value='gbp'>GBP</option>
                                            <option value="cad">CAD</option>
                                            <option value="jpy">JPY</option> */}
                                        </CFormSelect>
                                        {errors.currency && <small className="text-danger">{errors.currency}</small>}
                                        {/* <select className="form-select" value={personalData.cs_currency} disabled>
                                            <option>AED</option>
                                        </select> */}

                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Country <small className="text-danger">*</small></CFormLabel>

                                        <CFormSelect aria-label="expected currency" value={detailForm.country} onChange={(e) => setDetailForm({ ...detailForm, country: e.target.value })}>
                                            <option value=''>Select</option>
                                            <option value='usa'>USA</option>
                                            <option value="ind">IND</option>
                                        </CFormSelect>
                                        {errors.country && <small className="text-danger">{errors.country}</small>}
                                        {/* <select className="form-select" value={personalData.es_currecny} disabled>
                                            <option>AED</option>
                                        </select> */}

                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="dob" className="form-label"> DOB <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="date" value={detailForm.dob ? new Date(detailForm.dob).toISOString().split('T')[0] : ""} onChange={(e) => setDetailForm({ ...detailForm, dob: e.target.value })} />
                                        {errors.dob && <small className="text-danger">{errors.dob}</small>}
                                    </CCol>

                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Aadhar <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" value={detailForm?.aadhar} onChange={(e) => setDetailForm({ ...detailForm, aadhar: e.target.value })} />
                                        {errors.aadhar && <small className="text-danger">{errors.aadhar}</small>}
                                    </CCol>

                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Address <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="text" value={detailForm?.address} onChange={(e) => setDetailForm({ ...detailForm, address: e.target.value })} />
                                        {errors.address && <small className="text-danger">{errors.address}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="photo" className="form-label">Upload Photo <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        setDetailForm(prev => ({
                                                            ...prev,
                                                            photo: file,             // Actual file for submission
                                                        }));
                                                        setPhotoPreview(reader.result) // Preview for UI
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                        {photoPreview && (
                                            <img
                                                src={photoPreview}
                                                alt="Preview"
                                                style={{ width: '150px', marginTop: '10px', borderRadius: '8px' }}
                                            />
                                        )}
                                        {!photoPreview && detailForm?.photo && (
                                            <img
                                                src={`${base_url}/${detailForm?.photo}`}
                                                alt="Preview"
                                                style={{ width: '150px', marginTop: '10px', borderRadius: '8px' }}
                                            />
                                        )}
                                        {errors.photo && <small className="text-danger">{errors.photo}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Live Amount <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} value={detailForm?.liveAmount} onChange={(e) => setDetailForm({ ...detailForm, liveAmount: e.target.value })} />
                                        {errors.liveAmount && <small className="text-danger">{errors.liveAmount}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Demo Amount <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} value={detailForm?.demoAmount} onChange={(e) => setDetailForm({ ...detailForm, demoAmount: e.target.value })} />
                                        {errors.demoAmount && <small className="text-danger">{errors.demoAmount}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Password <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="password" value={detailForm?.password} onChange={(e) => setDetailForm({ ...detailForm, password: e.target.value })} />
                                        {errors.password && <small className="text-danger">{errors.password}</small>}
                                    </CCol>
                                    {/* <CCol sm={6} className="mb-3 d-flex gap-2">
                                        <CFormLabel htmlFor="title" className="form-label"> Kyc Verify </CFormLabel>
                                        <CFormCheck checked={detailForm.isKycVerify}  value={detailForm?.isKycVerify} onChange={(e) => setDetailForm({ ...detailForm, isKycVerify: e.target.checked })} />
                                    </CCol> */}
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Status <small className="text-danger">*</small></CFormLabel>
                                        <div className="aed-box">
                                            <CFormSelect aria-label="expected currency" value={detailForm.status} onChange={(e) => setDetailForm({ ...detailForm, status: e.target.value })}>
                                                <option value=''>Select</option>
                                                <option value='active'>Active</option>
                                                <option value="suspend">Suspend</option>
                                                <option value='deactivat'>Deactive</option>
                                            </CFormSelect>
                                            {errors.status && <small className="text-danger">{errors.status}</small>}
                                            {/* <select className="form-select" value={personalData.es_currecny} disabled>
                                            <option>AED</option>
                                        </select> */}
                                        </div>
                                    </CCol>

                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => navigate('/user-list')}> Close </CButton>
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

export default AddUser
