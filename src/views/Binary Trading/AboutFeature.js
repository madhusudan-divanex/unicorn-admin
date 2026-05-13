import React, { useEffect, useState } from 'react';
import { CForm, CFormInput, CFormLabel, CButton, CCol, CRow, CFormTextarea, CFormSelect } from '@coreui/react';
import { toast } from 'react-toastify';
import { base_url } from '../../baseUrl';
import { CCard, CCardHeader, CCardBody, CTable, CTableBody, CTableHead, CTableRow, CTableHeaderCell, CTableDataCell } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilPencil, cilTrash } from '@coreui/icons';
import { postApiData } from '../../services/api';
const AboutFeature = () => {
    const [isCreate, setIsCreate] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [features, setFeatures] = useState([])
    const token = JSON.parse(localStorage.getItem('token'));
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        icon: null,
        subHeading: '',
        iconPreview: null,
        value: null,
        type: '',
        heading: '',
        hindiHeading: '',
        hindiSubHeading: ''
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleiconChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({
                ...prev,
                icon: file,
                iconPreview: URL.createObjectURL(file),
            }));
        }
    };

    const [errors, setErrors] = useState({});

    const validate = () => {
        const err = {};
        if (!formData.heading.trim()) err.heading = 'Feature name is required';
        if (!formData.subHeading.trim()) err.subHeading = 'Feature sub heading is required';
        if (!formData.hindiHeading.trim()) err.hindiHeading = 'Feature name in hindi is required';
        if (!formData.hindiSubHeading.trim()) err.hindiSubHeading = 'Feature sub heading in hindi is required';
        if (!formData.icon) err.icon = 'Feature icon is required';

        setErrors(err);
        return Object.keys(err).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validate()) {
            return
        }
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('frontendData')) {
                toast.error("Permission denied");
                return;
            }
        }
        const data = new FormData();
        data.append('heading', formData.heading);
        data.append('subHeading', formData.subHeading);
        data.append('hindiHeading', formData.hindiHeading);
        data.append('hindiSubHeading', formData.hindiSubHeading);
        if (formData.icon) {
            data.append('icon', formData.icon);
        }
        if (isEdit) {
            data.append('id', formData._id);
            try {
                const response = await fetch(`${base_url}/update-about-feature`, {
                    method: 'PUT',
                    headers: {
                        'Token': token,
                    },
                    body: data,
                })

                if (!response.status) {
                    throw new Error('Failed to submit feature')
                }

                const result = await response.json()
                if (result.success) {

                    toast.success('Feature updated successfully!')
                    getFeatures()
                    setIsCreate(false)
                    setIsEdit(false)
                    // Optional: reset form
                    setFormData({ icon: '', subHeading: '', heading: '', hindiHeading: '', hindiSubHeading: '' })
                } else {
                    toast.error(result.message)
                }
            } catch (error) {

                toast.error(error?.response?.data?.message || 'Error submitting feature.')
            }
        }
        else {
            try {
                const response = await postApiData('about-feature', data)
                console.log(response)
                if (response.success) {
                    setIsCreate(false)
                    toast.success('Feature submitted successfully!')
                    getFeatures()
                } else {
                    toast.error(response.message)
                }


                // Optional: reset form
                setFormData({ icon: '', subHeading: '', heading: '', hindiHeading: '', hindiSubHeading: '' })
            } catch (error) {
                console.log(error)
                toast.error(error?.response?.data?.message || 'Error submitting feature.')
            }
        }
    }
    const getFeatures = async () => {
        try {
            const res = await fetch(`${base_url}/get-about-feature`);
            const data = await res.json();
            if (data.success) {
                setFeatures(data.features);
            } else {
                toast.error(data.message || "Failed to load Feature");
            }
        } catch (err) {

            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getFeatures();
    }, []);

    const deleteFeature = async (id) => {
        try {
            const res = await fetch(`${base_url}/delete-about-feature/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': "application/json",
                    'Token': token
                }
            });
            const data = await res.json();
            if (data.success) {
                getFeatures()
                toast.success("Feature deleted")
            } else {
                toast.error(data.message || "Failed to load Feature");
            }
        } catch (err) {

            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="container my-4">
            {!isCreate ? <CCard>
                <CCardHeader className='d-flex justify-content-between'>
                    <h5>About Features</h5>
                    <CButton className='btn btn-primary' onClick={() => setIsCreate(true)}>Create Feature</CButton>
                </CCardHeader>
                <CCardBody>
                    {loading ? (
                        <p>Loading...</p>
                    ) : features.length === 0 ? (
                        <p>No Feature's found.</p>
                    ) : (
                        <CTable bordered responsive>
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell scope="col">#</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Image</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Heading</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Action</CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {features.map((item, index) => (
                                    <CTableRow key={index}>
                                        <CTableHeaderCell scope="row">{index + 1}</CTableHeaderCell>
                                        <CTableDataCell>
                                            {item?.icon ? (
                                                <img
                                                    src={`${base_url}/${item.icon}`} // 🔁 Correct the path based on your backend
                                                    alt={item.heading}
                                                    style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '50%' }}
                                                />
                                            ) : (
                                                'No Image'
                                            )}
                                        </CTableDataCell>
                                        <CTableDataCell>{item?.heading}</CTableDataCell>
                                        <CTableDataCell className='d-flex gap-4'>
                                            <CButton className='btn text-white' color='info' onClick={() => {
                                                setIsCreate(true)
                                                setIsEdit(true)
                                                setFormData({
                                                    _id: item._id, // ✅ include the ID
                                                    ...item
                                                });
                                            }}><CIcon icon={cilInfo} /></CButton>
                                            <CButton className='btn text-white' color='danger' onClick={() => deleteFeature(item._id)}><CIcon icon={cilTrash} /></CButton>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    )}
                </CCardBody>
            </CCard> :
                <div className="card">
                    <div className="card-header"><h4>{isEdit ? 'Update' : 'Create'} Feature</h4></div>
                    <div className="card-body">
                        <CForm onSubmit={handleSubmit}>
                            <CRow>
                                <CCol sm={6}>
                                    <CFormLabel>Feature Name</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="heading"
                                        value={formData.heading}
                                        onChange={handleChange}
                                    />
                                    {errors.heading && <div className="text-danger">{errors.heading}</div>}
                                </CCol>
                                <CCol sm={6}>
                                    <CFormLabel>Feature Name in Hindi</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="hindiHeading"
                                        value={formData.hindiHeading}
                                        onChange={handleChange}
                                    />
                                    {errors.hindiHeading && <div className="text-danger">{errors.hindiHeading}</div>}
                                </CCol>
                                <CCol sm={6}>
                                    <CFormLabel>Sub Heading</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="subHeading"
                                        rows={5}
                                        value={formData.subHeading}
                                        onChange={handleChange}
                                    />
                                    {errors.subHeading && <div className="text-danger">{errors.subHeading}</div>}
                                </CCol>
                                <CCol sm={6}>
                                    <CFormLabel>Sub Heading in Hindi</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="hindiSubHeading"
                                        rows={5}
                                        value={formData.hindiSubHeading}
                                        onChange={handleChange}
                                    />
                                    {errors.hindiSubHeading && <div className="text-danger">{errors.hindiSubHeading}</div>}
                                </CCol>


                                <CCol sm={12}>
                                    <CFormLabel>Feature Icon</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="icon"
                                        accept='image/*'
                                        // value={formData.icon}
                                        onChange={handleiconChange}
                                    />
                                    {formData.iconPreview && (
                                        <div className="mt-3">
                                            <img
                                                src={formData.iconPreview}
                                                alt="Preview"
                                                style={{ maxWidth: '150px', borderRadius: '5px' }}
                                            />
                                        </div>
                                    )}
                                    {!formData.iconPreview && formData.icon && (
                                        <div className="mt-3">
                                            <img
                                                src={`${base_url}/${formData.icon}`}
                                                alt="Preview"
                                                style={{ maxWidth: '150px', borderRadius: '5px' }}
                                            />
                                        </div>
                                    )}

                                    {errors.icon && <div className="text-danger">{errors.icon}</div>}
                                </CCol>
                                <CCol xs={6} className="text-center">
                                    <CButton type="submit" color="secondary" onClick={() => {
                                        setFormData({ icon: '', subHeading: '', heading: '' })
                                        setIsCreate(false)
                                    }}>Close</CButton>
                                </CCol>
                                <CCol xs={6} className="text-center">
                                    <CButton type="submit" color="primary">Submit</CButton>
                                </CCol>
                            </CRow>
                        </CForm>
                    </div>
                </div>
            }</div>
    )
}

export default AboutFeature
