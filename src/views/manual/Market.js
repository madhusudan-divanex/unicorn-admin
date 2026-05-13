import React, { useEffect, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { getApiData, postApiData, updateApiData } from '../../services/api';
import { CFormLabel } from '@coreui/react';
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'


function Market() {
    const navigate = useNavigate()
    const [isCreate, setIsCreate] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [allMarkets, setAllMarkets] = useState([]);
    const [searchFilter, setSearchFilter] = useState('');
    const [filterMarkets, setFilterMarkets] = useState([]);
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const initialFormData = {
        name: '',
        description: '',
        hindiName:'',
        hindiDescription:'',
        walletType: '',
        promoCode: '',
        photo: null,
        amount:0,
        preview: null,
    };
    const formatDateTimeLocal = (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toISOString().slice(0, 16); // gives: YYYY-MM-DDTHH:mm
    };

    const [formData, setFormData] = useState(initialFormData);
    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (files && files[0]) {
            const file = files[0];
            setFormData(prev => ({
                ...prev,
                photo: file,
                preview: URL.createObjectURL(file)
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const [errors, setErrors] = useState({})
    const validateForm = () => {
        const errors = {};
        const {
            name,
            description,
            hindiName,
             hindiDescription,
            walletType,
            promoCode,
            amount,
            photo
        } = formData;

        if (!name?.trim()) errors.name = "Markets name is required";
        if (!description?.trim()) errors.description = "Description is required";
        if (!hindiName?.trim()) errors.hindiName = "Markets hindi name is required";
        if (!hindiDescription?.trim()) errors.hindiDescription = "Hindi description is required";
        if (!promoCode) errors.promoCode = "Promo code is required";
        if (!walletType) errors.walletType = "Wallet type is required";
        if (!photo) errors.photo = "Markets photo is required";
        if (!amount) errors.amount = "Markets amount is required";


        setErrors(errors); // set error state
        return Object.keys(errors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validateForm()) {
            const data = new FormData()
            if (formData.marketId) {
                data.append('marketId', formData.marketId)
            }
            data.append('name', formData.name)
            data.append('description', formData.description)
            data.append('hindiName', formData.hindiName)
            data.append('hindiDescription', formData.hindiDescription)
            data.append('amount', formData.amount)
            data.append('promoCode', formData.promoCode)
            data.append('walletType', formData.walletType)
            data.append('photo', formData.photo)
            if (isEdit) {
                const result = await updateApiData('update-market', data)
                if (result.success) {
                    toast.success('Markets updated')
                    getAllMarkets()
                    setIsCreate(false)
                }
            }
            else {
                const result = await postApiData('add-market', data)
                if (result.success) {
                    toast.success('Markets created')
                    getAllMarkets()
                    setIsCreate(false)
                }
            }
        } else {
        }
    };

    async function getAllMarkets() {
        const result = await getApiData(`get-market`)
        if (result.success) {
            setAllMarkets(result.allMarket);
            setFilterMarkets(result.allMarket)
        } else {
            
            setAllMarkets([])
            toast.error(result.message);
        }
    }
    useEffect(() => {
        const data = allMarkets.filter(item =>
            item?.name?.toLowerCase()?.includes(searchFilter?.toLowerCase())
        );
        setFilterMarkets(data);
    }, [searchFilter, allMarkets]);


    useEffect(() => {
        getAllMarkets();
    }, []);

    async function handleDelete(id) {

        const res = await fetch(`${base_url}/delete-market/${id}`, {
            method: 'delete',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            getAllMarkets()
            toast.success('Markets deleted')
        } else {
            toast.error(result.message);
        }
    }
    const exportData = filterMarkets

    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid ">
                    {!isCreate ?
                        <>
                            <div className="card">
                                <div className="card-body row ">
                                    {/* <h4 className="card-title">Markets List</h4> */}
                                    <div className='col-6 d-flex align-items-center'>
                                        <h5 className='me-2'> Search-:</h5> <input type='text' placeholder='Enter name' className='form-control' value={searchFilter} onChange={(e) => setSearchFilter(e.target.value)} />
                                    </div>
                                    <div className='col-6 d-flex justify-content-between'>
                                        <button onClick={() => {
                                            setFormData(initialFormData)
                                            setIsEdit(false)
                                            setIsCreate(true)
                                        }} className="btn btn-primary text-white">
                                            Create Market
                                        </button>
                                        <CSVLink className="btn btn-success text-white" data={exportData} filename={"market-data.csv"}>
                                            Export to CSV
                                        </CSVLink>
                                    </div>
                                </div>
                            </div>
                            <div className='card my-4'>
                                <div className="card-body">
                                    <div className="table table-responsive">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Wallet </th>
                                                    <th>Promo Codes</th>
                                                    <th>Amount</th>
                                                    {/* <th>Top Prizes</th> */}
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filterMarkets?.length > 0 ? (
                                                    filterMarkets
                                                        ?.map((item, key) => (
                                                            <tr key={key}>
                                                                <td>{item?.name}</td>
                                                                {/* <td>{item.description}</td>
                                                        <td>{new Date(item.startTime).toLocaleString()}</td>
                                                        <td>{new Date(item.endTime).toLocaleString()}</td> */}
                                                                <td>{item?.walletType}</td>
                                                                <td>{item?.promoCode.join(', ')}</td>
                                                                <td>{item?.amount}</td>
                                                                <td className="d-flex">
                                                                    <button
                                                                        type='button'
                                                                        onClick={() => {
                                                                            setFormData({ ...item, marketId: item?._id })
                                                                            setIsEdit(true)
                                                                            setIsCreate(true)
                                                                        }}
                                                                        className="btn btn-info btn-sm text-white mx-1"
                                                                    >
                                                                        <CIcon icon={cilInfo} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDelete(item?._id)}
                                                                        className="mx-1 btn btn-danger btn-sm text-white"
                                                                    >
                                                                        <CIcon icon={cilTrash} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="11" className="text-center">
                                                            No markets found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>

                                    </div>
                                </div>
                            </div>
                        </> :
                        <div className="card user-info">
                            <div className="card-header">
                                    <h4 className='card-title mb=0'>Markets Data</h4>
                            </div>
                            <form className='card-body'>
                                <CRow className="mb-3">
                                    {/* Name */}
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="name">
                                            Market Name <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={formData?.name}
                                            onChange={handleChange}
                                            name="name"
                                        />
                                        {errors.name && <small className="text-danger">{errors.name}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="name">
                                            Market Name in Hindi <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={formData?.hindiName}
                                            onChange={handleChange}
                                            name="hindiName"
                                        />
                                        {errors.hindiName && <small className="text-danger">{errors.hindiName}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="name">
                                           Amount <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={formData?.amount}
                                            onChange={handleChange}
                                            name="amount"
                                        />
                                        {errors.amount && <small className="text-danger">{errors.amount}</small>}
                                    </CCol>                                 

                                    {/* Wallet Type */}
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel>
                                            Wallet Type <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormSelect
                                            name="walletType"
                                            value={formData?.walletType}
                                            onChange={handleChange}
                                        >
                                            <option value=''>Select</option>
                                            <option value='live'>Live</option>
                                            <option value='demo'>Demo</option>
                                        </CFormSelect>
                                        {errors.walletType && (
                                            <small className="text-danger">{errors.walletType}</small>
                                        )}
                                    </CCol>

                                    {/* Promo Code */}
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel>
                                            Promo Codes (seperated by , )<small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="promoCode"
                                            value={formData?.promoCode}
                                            onChange={handleChange}
                                        />
                                        {errors.promoCode && (
                                            <small className="text-danger">{errors.promoCode}</small>
                                        )}
                                    </CCol>

                                    {/* Photo Upload */}
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel>
                                            Upload Photo <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormInput
                                            type="file"
                                            accept="image/*"
                                            name="photo"
                                            onChange={handleChange}
                                        />
                                        {errors.photo && <small className="text-danger">{errors.photo}</small>}

                                        {/* Preview */}
                                        {formData.preview && (
                                            <div className="mt-2">
                                                <strong>Preview:</strong>
                                                <img
                                                    src={formData.preview}
                                                    alt="Preview"
                                                    style={{ maxWidth: '200px', display: 'block', marginTop: '10px' }}
                                                />
                                            </div>
                                        )}
                                        {formData.photo && !formData.preview && (
                                            <div className="mt-2">
                                                <strong>Preview:</strong>
                                                <img
                                                    src={`${base_url}/${formData.photo}`}
                                                    alt="Preview"
                                                    style={{ maxWidth: '200px', display: 'block', marginTop: '10px' }}
                                                />
                                            </div>
                                        )}
                                    </CCol>
                                    {/* Description */}
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="description">
                                            Description <small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormTextarea
                                            type="text"
                                            rows={3}
                                            value={formData?.description}
                                            onChange={handleChange}
                                            name="description"
                                        />
                                        {errors.description && (
                                            <small className="text-danger">{errors.description}</small>
                                        )}
                                    </CCol>
                                    <CCol sm={12} className="mb-3">
                                        <CFormLabel htmlFor="description">
                                            Description in Hindi<small className="text-danger">*</small>
                                        </CFormLabel>
                                        <CFormTextarea
                                            type="text"
                                            rows={3}
                                            value={formData?.hindiDescription}
                                            onChange={handleChange}
                                            name="hindiDescription"
                                        />
                                        {errors.hindiDescription && (
                                            <small className="text-danger">{errors.hindiDescription}</small>
                                        )}
                                    </CCol>
                                </CRow>

                                {/* Buttons */}
                                <div className="d-flex justify-content-between">
                                    <CButton
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setIsCreate(false)}
                                    >
                                        Cancel
                                    </CButton>
                                    <CButton type="submit" className="btn btn-primary" onClick={handleSubmit}>
                                        {isEdit ? 'Update' : 'Create'} Market
                                    </CButton>
                                </div>
                            </form>


                        </div>
                    }
                </div>
            }
        </div>
    )
}
export default Market