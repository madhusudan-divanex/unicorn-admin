import React, { useEffect, useState } from 'react';
import { CForm, CFormInput, CFormLabel, CButton, CCol, CRow, CFormTextarea, CFormSelect } from '@coreui/react';
import { toast } from 'react-toastify';
import { base_url } from '../../baseUrl';
import { CCard, CCardHeader, CCardBody, CTable, CTableBody, CTableHead, CTableRow, CTableHeaderCell, CTableDataCell } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilPencil, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
const PartnerCategory = () => {
    const [isCreate, setIsCreate] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [categories, setCategories] = useState([])
    const token = JSON.parse(localStorage.getItem('token'));
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        image: null,
        subHeading: '',
        hindiHeading: '',
        hindiSubHeading: '',
        imagePreview: null,
        value: null,
        type: '',
        heading: '',
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({
                ...prev,
                image: file,
                imagePreview: URL.createObjectURL(file),
            }));
        }
    };

    const [errors, setErrors] = useState({});

    const validate = () => {
        const err = {};
        if (!formData.heading.trim()) err.heading = 'Category name is required';
        if (!formData.subHeading.trim()) err.subHeading = 'Category sub heading is required';
        if (!formData.hindiHeading.trim()) err.hindiHeading = 'Category name in hindi is required';
        if (!formData.hindiSubHeading.trim()) err.hindiSubHeading = 'Category sub heading in hindi is required';
        if (!formData.image) err.image = 'Category image is required';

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
        setLoading(true)
        const data = new FormData();
        data.append('heading', formData.heading);
        data.append('subHeading', formData.subHeading);
        data.append('hindiHeading', formData.hindiHeading);
        data.append('hindiSubHeading', formData.hindiSubHeading);

        if (formData.image) {
            data.append('image', formData.image);
        }
        if (isEdit) {
            data.append('id', formData._id);
            try {
                const response = await fetch(`${base_url}/update-partner-category`, {
                    method: 'PUT',
                    headers: {
                        'Token': token
                    },
                    body: data,
                })

                if (!response.status) {
                    throw new Error('Failed to submit category')
                }

                const result = await response.json()
                getCategories()
                toast.success('Category updated successfully!')
                setIsCreate(false)
                setIsEdit(false)


                // Optional: reset form
                setFormData({ icon: '', subHeading: '', heading: '' })
            } catch (error) {

                alert('Error submitting category.')
            }
        }
        else {
            try {
                const response = await fetch(`${base_url}/partner-category`, {
                    method: 'POST',
                    headers: {
                        'Token': token
                    },
                    body: data,
                })

                if (!response.status) {
                    throw new Error('Failed to submit category')
                }

                const result = await response.json()
                getCategories()
                toast.success('Category submitted successfully!')
                setIsCreate(false)


                // Optional: reset form
                setFormData({ icon: '', subHeading: '', heading: '', type: '' })
            } catch (error) {

                alert('Error submitting category.')
            }
        }
        setLoading(false)
    }
    const getCategories = async () => {
        try {
            const res = await fetch(`${base_url}/get-partner-category`);
            const data = await res.json();
            if (data.success) {
                setCategories(data.partnerCategory);
            } else {
                toast.error(data.message || "Failed to load Category");
            }
        } catch (err) {

            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getCategories();
    }, []);

    const deleteCategory = async (id) => {
        try {
            const res = await fetch(`${base_url}/delete-partner-category/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': "application/json",
                    'Token': token
                }
            });
            const data = await res.json();
            if (data.success) {
                getCategories()
                toast.success("Category deleted")
            } else {
                toast.error(data.message || "Failed to load Category");
            }
        } catch (err) {

            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };
    return (
        <>
            {loading?<Loader/>
            :<div className="container my-4">
                {!isCreate ? <CCard>
                    <CCardHeader className='d-flex justify-content-between'>
                        <h5>Partner Categories</h5>
                        <CButton className='btn btn-primary' onClick={() => setIsCreate(true)}>Create Category</CButton>
                    </CCardHeader>
                    <CCardBody>
                        {loading ? (
                            <p>Loading...</p>
                        ) : categories.length === 0 ? (
                            <p>No Category's found.</p>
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
                                    {categories.map((item, index) => (
                                        <CTableRow key={index}>
                                            <CTableHeaderCell scope="row">{index + 1}</CTableHeaderCell>
                                            <CTableDataCell>
                                                {item?.image ? (
                                                    <img
                                                        src={`${base_url}/${item.image}`} // 🔁 Correct the path based on your backend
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
                                                <CButton className='btn text-white' color='danger' onClick={() => deleteCategory(item._id)}><CIcon icon={cilTrash} /></CButton>
                                            </CTableDataCell>
                                        </CTableRow>
                                    ))}
                                </CTableBody>
                            </CTable>
                        )}
                    </CCardBody>
                </CCard> :
                    <div className="card">
                        <div className="card-header"><h4>{isEdit ? 'Update' : 'Create'} Category</h4></div>
                        <div className="card-body">
                            <CForm onSubmit={handleSubmit}>
                                <CRow>
                                    <CCol sm={6}>
                                        <CFormLabel>Category Name</CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="heading"
                                            value={formData.heading}
                                            onChange={handleChange}
                                        />
                                        {errors.heading && <div className="text-danger">{errors.heading}</div>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Category Name in Hindi</CFormLabel>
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
                                        <CFormLabel>Category Image</CFormLabel>
                                        <CFormInput
                                            type="file"
                                            name="icon"
                                            // value={formData.icon}
                                            onChange={handleImageChange}
                                        />
                                        {formData.imagePreview && (
                                            <div className="mt-3">
                                                <img
                                                    src={formData.imagePreview}
                                                    alt="Preview"
                                                    style={{ maxWidth: '150px', borderRadius: '5px' }}
                                                />
                                            </div>
                                        )}
                                        {!formData.imagePreview && formData.image && (
                                            <div className="mt-3">
                                                <img
                                                    src={`${base_url}/${formData.image}`}
                                                    alt="Preview"
                                                    style={{ maxWidth: '150px', borderRadius: '5px' }}
                                                />
                                            </div>
                                        )}
                                        {errors.image && <div className="text-danger">{errors.image}</div>}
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
                }</div>}
        </>
    )
}

export default PartnerCategory
