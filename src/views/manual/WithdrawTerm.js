import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'

import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import Loader from '../../layout/loader'
import CIcon from '@coreui/icons-react'
import { cilBookmark, cilEnvelopeLetter, cilTouchApp } from '@coreui/icons'
import { getApiData, getSecureApiData, postApiData, updateApiData } from '../../services/api'
function WithdrawTerm() {
    const params = useParams()
    const userId = params.id
    const navigate = useNavigate()
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [userData, setUserData] = useState([]);

    const [errors, setErrors] = useState({});
    const [detailForm, setDetailForm] = useState({

        minDepositeAmount: null,
        minWithdrawAmount: null,
        minWithdrawAmount: null,
        withdrawSchedule: '',
        fee: "",
        isKycRequired: "",
    });


    const handleSubmit = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        // if (!isOwner) {
        //     if (!pData.includes('withdrawTerm')) {
        //         toast.error("Permission denied");
        //         return;
        //     }
        // }
        const newErrors = {};
        const requiredFields = [

            "withdrawSchedule",
            "maxWithdrawAmount",
            "fee",
            "minDepositeAmount",
            "minWithdrawAmount",
            "isKycRequired",
            // "marital_withdrawSchedule"
        ];

        for (const key of requiredFields) {
            if (detailForm[key] === "" || detailForm[key] === null || detailForm[key] === undefined) {

                newErrors[key] = `Please fill in the ${key.replace(/_/g, " ")}`;

            }
        }

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) {
            toast.error("Please fill in all required fields correctly.");
            return;
        }

        const result = await postApiData(`add-withdraw-term`, detailForm)
        if (result.success) {
            toast.success('Term updated successfully')
            // navigate('/user-list')
            getTermData()
        } else {
            if(result.message=='Session Timeout'){
                localStorage.clear()
                navigate('/')
            }
            toast.error(result.message);
            setLoading(false); // Ensure loading is set to false on API error
        }

    };
    async function getTermData() {
        setLoading(true)
        try {
            const result = await getApiData(`get-withdraw-term`)
            if (result.success) {
                setDetailForm(result.term)
                setLoading(false)
                ;
            } else {
                // toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally{
            setLoading(false);
        }
    }
    useEffect(() => {
        getTermData()
    }, [])
    return (
        <>
            {loading ?
                <Loader /> :
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>Withdraw Term</h5>
                            </div>
                            <form>
                                <CRow className="mb-3">

                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Kyc Requried<small className="text-danger">*</small></CFormLabel>

                                        <CFormSelect
                                            aria-label="current isKycRequired"
                                            value={detailForm?.isKycRequired?.toString()} // convert to string
                                            onChange={(e) =>
                                                setDetailForm({
                                                    ...detailForm,
                                                    isKycRequired: e.target.value === 'true', // convert string back to boolean
                                                })
                                            }
                                        >
                                            <option value=''>Select</option>
                                            <option value='true'>Yes</option>
                                            <option value='false'>No</option>
                                        </CFormSelect>


                                        {errors.isKycRequired && <small className="text-danger">{errors.isKycRequired}</small>}
                                        {/* <select className="form-select" value={personalData.cs_currency} disabled>
                                            <option>AED</option>
                                        </select> */}

                                    </CCol>



                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Fee %<small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} max={99} value={detailForm?.fee} onChange={(e) => setDetailForm({ ...detailForm, fee: e.target.value })} />
                                        {errors.fee && <small className="text-danger">{errors.fee}</small>}
                                    </CCol>



                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Minimum Deposit Amount <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} value={detailForm?.minDepositeAmount} onChange={(e) => setDetailForm({ ...detailForm, minDepositeAmount: e.target.value })} />
                                        {errors.minDepositeAmount && <small className="text-danger">{errors.minDepositeAmount}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Minimum Withdraw Amount <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} value={detailForm?.minWithdrawAmount} onChange={(e) => setDetailForm({ ...detailForm, minWithdrawAmount: e.target.value })} />
                                        {errors.minWithdrawAmount && <small className="text-danger">{errors.minWithdrawAmount}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Maximum Withdraw Amount <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="number" min={0} value={detailForm?.maxWithdrawAmount} onChange={(e) => setDetailForm({ ...detailForm, maxWithdrawAmount: e.target.value })} />
                                        {errors.maxWithdrawAmount && <small className="text-danger">{errors.maxWithdrawAmount}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Withdraw Schedule <small className="text-danger">*</small></CFormLabel>
                                        <div className="aed-box">
                                            <CFormSelect aria-label="expected currency" value={detailForm.withdrawSchedule} onChange={(e) => setDetailForm({ ...detailForm, withdrawSchedule: e.target.value })}>
                                                <option value=''>Select</option>
                                                <option value='daily'>Daily</option>
                                                <option value="weekly">Weekly</option>
                                                <option value='monthly'>Monthly</option>
                                            </CFormSelect>
                                            {errors.withdrawSchedule && <small className="text-danger">{errors.withdrawSchedule}</small>}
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

export default WithdrawTerm
