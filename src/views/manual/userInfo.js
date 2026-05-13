import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'
import './userInfo.css'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import Loader from '../../layout/loader'
import CIcon from '@coreui/icons-react'
import { cilBookmark, cilEnvelopeLetter, cilTouchApp } from '@coreui/icons'
import { getApiData, getSecureApiData, postApiData, updateApiData } from '../../services/api'
function userInfo() {
    const params = useParams()
    const userId = params.id
    const navigate = useNavigate()
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [dollerRate, setDollerRate] = useState(0)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [userData, setUserData] = useState([]);
    const [kycData, setKycData] = useState()
    const [userTransaction, setUserTransaction] = useState([]);
    const [userTournament, setUserTournament] = useState([]);
    const [userTrade, setUserTrade] = useState([]);
    const [userOrder, setUserOrder] = useState([])
    const [allTransaction, setAllTransaction] = useState([])
    const [errors, setErrors] = useState({});
    const [currentTransactionPage, setCurrentTransactionPage] = useState(1);
    const [totalTransactionPages, setTotalTransactionPages] = useState(0);
    const transactionLimit = 10;
    const [currentTradePage, setCurrentTradePage] = useState(1);
    const [totalTradePages, setTotalTradePages] = useState(1);
    const [currentOrderPage, setCurrentOrderPage] = useState(1);
    const [totalOrderPages, setTotalOrderPages] = useState(1);
    const orderLimit = 10
    const tradeLimit = 10;
    const [detailForm, setDetailForm] = useState({
        email: "",
        nickName: "",
        userPhoto: null,
        lastNme: "",
        phone: "",
        liveAmount: null,
        isKycVerify: false,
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
    async function getUserData() {
        try {
            const result = await getSecureApiData(`admin/get-user-data/${userId}`)
            if (result.success) {
                setUserData(result.user)
                setUserTournament(result?.userTournament)
                setUserTrade(result?.userTrade)
                setKycData(result?.userKyc)
                setTotalTransactionPages(Math.ceil(result?.userTransaction?.length / transactionLimit))
                setAllTransaction(result?.userTransaction)
                setLoading(false)

                    ;
            } else {
                // toast.error(result.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    }

    async function getUserTrade(page) {
        try {
            const result = await getSecureApiData(`get-user-trades/${userId}?page=${page}&limit=${tradeLimit}`)
            if (result.success) {
                setUserTrade(result.userTrade)
                setTotalTradePages(result?.totalPages)
                setCurrentTradePage(page)
                setLoading(false)

            } else {
                // toast.error(result.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    }
    async function getUserOrder(page) {
        try {
            const result = await getSecureApiData(`get-user-orders/${userId}?page=${page}&limit=${tradeLimit}`)
            if (result.success) {
                setUserOrder(result.userOrder)
                setTotalOrderPages(result?.totalPages)
                setCurrentOrderPage(page)
                setLoading(false)

            } else {
                // toast.error(result.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    }
    useEffect(() => {
        getUserData()
        getWebisteSetting()
        getUserTrade(1)
        getUserOrder(1)
    }, [])
    useEffect(() => {
        const start = (currentTransactionPage - 1) * transactionLimit;
        const end = start + transactionLimit;
        const paginatedData = allTransaction?.slice(start, end);
        setUserTransaction(paginatedData);
    }, [allTransaction, currentTransactionPage]);


    useEffect(() => {
        setDetailForm(userData)
    }, [userData]);

    const updatePersonal = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions'));
        console.log(pData)
        if (!isOwner) {
            if (!pData.includes('editUser')) {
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
            "country",
            "address",
            "aadhar",
            "dob",
            "liveAmount",
            "demoAmount"
            // "marital_status"
        ];
        const formatFieldName = (key) => {
            return key
                .replace(/([A-Z])/g, " $1")   // add space before capital letters
                .replace(/_/g, " ")           // replace underscores
                .toLowerCase();               // convert to lowercase
        };
        for (const key of requiredFields) {
            if (
                detailForm[key] === "" ||
                detailForm[key] === null ||
                detailForm[key] === undefined
            ) {
                if (key === "dob" && detailForm[key] === null) {
                    newErrors[key] = `Please fill in the date of birth.`;
                } else {
                    newErrors[key] = `Please fill in the ${formatFieldName(key)}.`;
                }
            }
        }

        // Specific validation for phone number if needed (e.g., minimum length)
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
        data.append('isKycVerify', detailForm.isKycVerify)
        data.append('nickName', detailForm.nickName)
        data.append('address', detailForm.address)
        data.append('aadhar', detailForm.aadhar)
        data.append('phone', detailForm.phone)
        data.append('dob', sanitizedForm.dob)
        data.append('status', detailForm.status)
        data.append('country', detailForm.country)
        data.append('currency', detailForm.currency)
        data.append('liveAmount', detailForm.liveAmount)
        data.append('demoAmount', detailForm.demoAmount)
        data.append('photo', detailForm.photo)
        data.append('userId', userId)
        try {
            const result = await updateApiData(`admin/update-user-data`, data)
            if (result.success) {
                toast.success('User updated')
                navigate('/user-list')
                getUserData()

            } else {
                toast.error(result.message);
                setLoading(false); // Ensure loading is set to false on API error
            }
        } catch (err) {
            console.error("API submission error:", err); // Log the full error
            toast.error(err.response?.data?.error || "An error occurred during profile creation.");
            setLoading(false); // Ensure loading is set to false on network error
        }
    };

    async function handleAction() {

        const res = await fetch(`${base_url}/user-account-action/${userId}`, {
            method: 'get',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {

            getUserData()
            setLoading(false)
        } else {
            toast.error(result.message);
        }
    }
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };
    const handlePrevPage = () => {
        if (currentTradePage > 1) {
            getUserTrade(currentTradePage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentTradePage < totalTransactionPages) {
            getUserTrade(currentTradePage + 1);
        }
    };
    const handleOrderPrev = () => {
        if (currentOrderPage > 1) {
            getUserOrder(currentOrderPage - 1);
        }
    };

    const handleOrderNext = () => {
        if (currentOrderPage < totalTransactionPages) {
            getUserOrder(currentOrderPage + 1);
        }
    };
    const handleTransPrevPage = () => {
        if (currentTransactionPage > 1) {
            setCurrentTransactionPage(currentTransactionPage - 1);
        }
    };

    const handleTransNextPage = () => {
        if (currentTransactionPage < totalTransactionPages) {
            setCurrentTransactionPage(currentTransactionPage + 1);
        }
    };
    async function getWebisteSetting() {
        const result = await getApiData('get-website-setting')
        if (result.success) {
            const data = result.setting
            setDollerRate(data.dollerToInr || 90)
        }
    }
    async function convertCurrency(currency) {
        // const currency = detailForm.currency == 'inr' ? 'inr' : 'usd';
        const exchangeRate = dollerRate || 87;

        let liveAmount, demoAmount;

        if (currency == 'inr') {
            liveAmount = detailForm.liveAmount * exchangeRate;
            demoAmount = detailForm.demoAmount * exchangeRate;
        } else {
            liveAmount = detailForm.liveAmount / exchangeRate;
            demoAmount = detailForm.demoAmount / exchangeRate;
        }

        setDetailForm({
            ...detailForm,
            liveAmount,
            demoAmount
        });
    }




    return (
        <>
            {loading ?
                <Loader /> :
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className='card-header d-flex justify-content-between'>
                            <h5>User Data</h5>
                        </div>
                        <div className="card-body">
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
                                        <CFormInput type="text" value={detailForm?.phone} onChange={(e) => setDetailForm({ ...detailForm, phone: e.target.value })} />
                                        {errors.phone && <small className="text-danger">{errors.phone}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Email <small className="text-danger">*</small></CFormLabel>
                                        <CFormInput type="email" value={detailForm?.email} onChange={(e) => setDetailForm({ ...detailForm, email: e.target.value })} />
                                        {errors.email && <small className="text-danger">{errors.email}</small>}
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Currency<small className="text-danger">*</small></CFormLabel>
                                        <CFormSelect
                                            aria-label="current currency"
                                            value={detailForm?.currency}
                                            onChange={(e) => {
                                                const newCurrency = e.target.value;

                                                convertCurrency(newCurrency);
                                                setDetailForm((prev) => ({ ...prev, currency: e.target.value }));
                                            }}
                                        >
                                            <option value=''>Select</option>
                                            <option value='usd'>USD</option>
                                            <option value="inr">INR</option>
                                        </CFormSelect>

                                        {errors.currency && <small className="text-danger">{errors.currency}</small>}
                                        {/* <select className="form-select" value={personalData.cs_currency} disabled>
                                            <option>AED</option>
                                        </select> */}

                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Country <small className="text-danger">*</small></CFormLabel>

                                        <CFormSelect aria-label="expected currency" value={detailForm.country} onChange={(e) => setDetailForm({ ...detailForm, coutnry: e.target.value })}>
                                            <option value=''>Select</option>
                                            <option value='usa'>USA</option>
                                            <option value="ind">IND</option>
                                        </CFormSelect>
                                        {errors.coutnry && <small className="text-danger">{errors.coutnry}</small>}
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
                                        {detailForm?.photo && (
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
                                                <option value='deactivat'>Deactive</option>

                                                <option value="suspend">Suspend</option>
                                            </CFormSelect>
                                            {errors.status && <small className="text-danger">{errors.status}</small>}
                                            {/* <select className="form-select" value={personalData.es_currecny} disabled>
                                            <option>AED</option>
                                        </select> */}
                                        </div>
                                    </CCol>
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => navigate(-1)}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={(e) => updatePersonal(e)}> Save </CButton>
                                </div>
                            </form>
                        </div>

                    </div>
                    <div className="card my-5 ">
                        <div className='card-header d-flex justify-content-between'>
                            <h5>Kyc Detail </h5>
                        </div>
                        <div className="card-body">
                            {kycData ? <form>
                                <CRow className="mb-3">

                                    <CCol lg={6} sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Type</CFormLabel>
                                        <CFormInput type="text" value={kycData?.type} readOnly />
                                    </CCol>
                                    <CCol lg={6} sm={12} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Date</CFormLabel>
                                        <CFormInput type="date" value={kycData?.createdAt ? new Date(kycData?.createdAt).toISOString().split('T')[0] : ''} readOnly />
                                    </CCol>
                                    <CCol sm={12} lg={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                        <CFormSelect type="text" value={kycData?.status} readOnly>
                                            <option value="">Select</option>
                                            <option value="pending">Pending</option>
                                            <option value="verify">Verify</option>
                                            <option value="reject">Reject</option>
                                        </CFormSelect>
                                    </CCol>
                                    <CCol sm={12} className="mb-3 d-flex flex-column">
                                        <CFormLabel htmlFor="title" className="form-label"> Image</CFormLabel>
                                        <img src={`${base_url}/${kycData?.document}`} style={{ width: '450px', height: '300px' }} />
                                    </CCol>


                                </CRow>

                            </form> : 'Not Found'}
                        </div>

                    </div>
                    <div className='card my-5'>
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Total Transaction</h4>
                            <button className="btn btn-primary" type="button" >
                                {allTransaction?.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Amount </th>
                                            <th scope="col">Type</th>
                                            <th scope="col">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userTransaction?.length > 0 ? (
                                            userTransaction?.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td className='text-capitalize'>{item?.amount}</td>
                                                    <td className='text-capitalize'>{item?.type}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Transaction found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                                <div className='d-flex justify-content-between'>
                                    <button className='btn btn-outline-secondary' onClick={handleTransPrevPage} disabled={currentTransactionPage === 1}>
                                        Previous
                                    </button>
                                    <span className='text-white'> Page {currentTransactionPage} of {totalTransactionPages} </span>
                                    <button className='btn btn-outline-primary' onClick={handleTransNextPage} disabled={currentTransactionPage === totalTransactionPages}>
                                        Next
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className='card my-5'>
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Join Tournament</h4>
                            <button className="btn btn-primary" type="button" >
                                {userTournament?.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Name </th>
                                            <th scope="col">Entry Fee</th>
                                            <th scope="col">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userTournament.length > 0 ? (
                                            userTournament.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td className='text-capitalize'>{item?.tournamentId?.name}</td>
                                                    <td className='text-capitalize'>{item?.tournamentId?.entryFee}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Tournament found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>

                            </div>

                        </div>
                    </div>
                    <div className='card my-5'>
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">User Trade</h4>
                            <button className="btn btn-primary" type="button" >
                                {userTrade?.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Pair</th>
                                            <th scope="col">Open Price </th>
                                            <th scope="col">Amount </th>
                                            <th scope="col">Time </th>
                                            <th scope="col">Direction </th>
                                            <th scope="col">Wallet </th>
                                            <th scope="col">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userTrade.length > 0 ? (
                                            userTrade.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td className='text-capitalize'>{item?.tradePair}</td>
                                                    <td className='text-capitalize'>{item?.openPrice}</td>
                                                    <td className='text-capitalize'>{item?.amount}</td>
                                                    <td className='text-capitalize'>{item?.time}</td>
                                                    <td className='text-capitalize'>{item?.type}</td>
                                                    <td className='text-capitalize'>{item?.walletUse}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Trade found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                                <div className='d-flex justify-content-between'>
                                    <button className='btn btn-outline-secondary' onClick={handlePrevPage} disabled={currentTradePage === 1}>
                                        Previous
                                    </button>
                                    <span className='text-white'> Page {currentTradePage} of {totalTradePages} </span>
                                    <button className='btn btn-outline-primary' onClick={handleNextPage} disabled={currentTradePage === totalTradePages}>
                                        Next
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className='card my-5'>
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">User Order</h4>
                            <button className="btn btn-primary" type="button" >
                                {userOrder?.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Pair</th>
                                            <th scope="col">Open Price </th>
                                            <th scope="col">Amount </th>
                                            <th scope="col">Wallet</th>
                                            <th scope="col">Profit </th>
                                            <th scope="col">Direction </th>
                                            <th scope="col">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userOrder.length > 0 ? (
                                            userOrder.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td className='text-capitalize'>{item?.tradePair}</td>
                                                    <td className='text-capitalize'>{item?.openPrice}</td>
                                                    <td className='text-capitalize'>{item?.amount}</td>
                                                    <td className=''>{item?.walletUse}</td>
                                                    <td className='text-capitalize'>{item?.profit}</td>
                                                    <td className='text-capitalize'>{item?.type}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Order found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                                <div className='d-flex justify-content-between'>
                                    <button className='btn btn-outline-secondary' onClick={handleOrderPrev} disabled={currentOrderPage === 1}>
                                        Previous
                                    </button>
                                    <span className='text-white'> Page {currentOrderPage} of {totalOrderPages} </span>
                                    <button className='btn btn-outline-primary' onClick={handleOrderNext} disabled={currentOrderPage === totalOrderPages}>
                                        Next
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>


                </div>
            }
        </>

    )
}

export default userInfo
