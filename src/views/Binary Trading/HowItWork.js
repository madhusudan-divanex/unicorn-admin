import React, { useEffect, useState } from 'react'
import { deleteApiData, getApiData, postApiData, updateApiData } from '../../services/api'
import { CCard, CForm, CRow, CCol, CFormLabel, CFormInput, CFormSelect, CCardHeader, CCardBody, CTable, CTableBody, CTableHead, CTableRow, CTableHeaderCell, CTableDataCell, CButton } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilPencil, cilTrash } from '@coreui/icons';
import { toast } from 'react-toastify';
import { base_url } from '../../baseUrl';
import Loader from '../../layout/loader';
function HowItWork() {
    const [loading, setLoading] = useState(false)
    const [workForm, setWorkForm] = useState({ hindiHeading: "", hindiSubHeading: "", heading: "", subHeading: "", image: null, type: "", imagePreview: null })
    const [isCreate, setIsCreate] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [workData, setWorkData] = useState([])

    async function getData() {
        const data = await getApiData('how-it-work')
        setWorkData(data?.workData)
    }
    useEffect(() => {
        getData()
    }, [])
    const handleChange = (e) => {
        const { name, value } = e.target;
        setWorkForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith("image/")) {
            setWorkForm((prev) => ({
                ...prev,
                image: file,
                imagePreview: URL.createObjectURL(file),
            }));
        } else {
            e.target.value = null;
            toast.error("Only image files are allowed");
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!workForm.heading || !workForm.subHeading || !workForm.image || !workForm.type) {
            toast.error("Please fill all fields and upload an image");
            return;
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
        const data = new FormData()
        data.append('heading', workForm.heading)
        data.append('subHeading', workForm.subHeading)
        data.append('hindiHeading', workForm.hindiHeading)
        data.append('hindiSubHeading', workForm.hindiSubHeading)
        data.append('type', workForm.type)
        data.append('image', workForm.image)
        if (isEdit) {
            data.append('id', workForm.id)
            const result = await updateApiData('how-it-work', data)
            if (result.success) {
                toast.success("Data added")
                setWorkForm({ heading: "", subHeading: "", image: null, type: "" })
                setIsCreate(false)
                setIsEdit(false)
                getData()
            }
            else {
                toast.error(result.message)
            }
        }
        else {
            const result = await postApiData('how-it-work', data)
            if (result.success) {
                toast.success("data added")
                setWorkForm({ hindiHeading: "", hindiSubHeading: "", heading: "", subHeading: "", image: null, type: "" })
                setIsCreate(false)
                getData()
            }
            else {
                toast.error(result.message)
            }
        }
        setLoading(false)
    };
    const deleteWork = async (id) => {
        try {
            const data = await deleteApiData(`how-it-work/${id}`)
            if (data.success) {
                getData()
                toast.success("Work deleted")
            } else {
                toast.error(data.message || "Failed to load Work");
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
                    <h5>How It Work User & Partner</h5>
                    <CButton className='btn btn-primary' onClick={() => setIsCreate(true)}>Create</CButton>
                </CCardHeader>
                <CCardBody>
                    {loading ? (
                        <p>Loading...</p>
                    ) : workData.length === 0 ? (
                        <p>No How it work's found.</p>
                    ) : (
                        <CTable bordered responsive>
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell scope="col">#</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Type</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Image</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">User</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Description</CTableHeaderCell>
                                    <CTableHeaderCell scope="col">Action</CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {workData.map((item, index) => (
                                    <CTableRow key={index}>
                                        <CTableHeaderCell scope="row">{index + 1}</CTableHeaderCell>
                                        <CTableDataCell>{item?.type}</CTableDataCell>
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
                                        <CTableDataCell>
                                            {item?.subHeading.slice(0, 30) + '...'}
                                        </CTableDataCell>
                                        <CTableDataCell className='d-flex gap-4'>
                                            <CButton className='btn text-white' color='info' onClick={() => {
                                                setIsCreate(true)
                                                setIsEdit(true)
                                                setWorkForm({
                                                    id: item._id, // ✅ include the ID
                                                    ...item
                                                });
                                            }}><CIcon icon={cilInfo} /></CButton>
                                            <CButton className='btn text-white' color='danger' onClick={() => deleteWork(item._id)}><CIcon icon={cilTrash} /></CButton>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    )}
                </CCardBody>
            </CCard> :
                <div className="card">
                    <div className="card-header"><h4>{isEdit ? 'Update' : 'Create'} How it Work</h4></div>
                    <div className="card-body">
                        <CForm onSubmit={handleSubmit}>
                            <CRow className="mb-3">
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel>Heading</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="heading"
                                        value={workForm.heading}
                                        onChange={handleChange}
                                        required
                                    />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel>Heading in Hindi</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="hindiHeading"
                                        value={workForm.hindiHeading}
                                        onChange={handleChange}
                                        required
                                    />
                                </CCol>

                                <CCol sm={6} className="mb-3">
                                    <CFormLabel>Sub Heading</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="subHeading"
                                        value={workForm.subHeading}
                                        onChange={handleChange}
                                        required
                                    />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel>Sub Heading in Hindi</CFormLabel>
                                    <CFormInput
                                        type="text"
                                        name="hindiSubHeading"
                                        value={workForm.hindiSubHeading}
                                        onChange={handleChange}
                                        required
                                    />
                                </CCol>

                                <CCol sm={12} className="mb-3">
                                    <CFormLabel>Type</CFormLabel>
                                    <CFormSelect
                                        name="type"
                                        value={workForm.type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Type</option>
                                        <option value="user">User</option>
                                        <option value="partner">Partner</option>
                                        {/* <option value="internship">Internship</option> */}
                                    </CFormSelect>
                                </CCol>

                                <CCol sm={12} className="mb-3">
                                    <CFormLabel>Image</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    // required
                                    />
                                </CCol>
                                {workForm.imagePreview && (
                                    <div className="mt-3">
                                        <img
                                            src={workForm.imagePreview}
                                            alt="Preview"
                                            style={{ maxWidth: '150px', borderRadius: '5px' }}
                                        />
                                    </div>
                                )}
                                {!workForm.imagePreview && workForm.image && (
                                    <div className="mt-3">
                                        <img
                                            src={`${base_url}/${workForm.image}`}
                                            alt="Preview"
                                            style={{ maxWidth: '150px', borderRadius: '5px' }}
                                        />
                                    </div>
                                )}
                            </CRow>
                            <div className='d-flex justify-content-between'>
                                <CButton type="submit" color="secondary" onClick={() => {
                                    setIsCreate(false)
                                    setIsEdit(false)
                                    setWorkForm({ heading: "", subHeading: "", image: null, type: "" })
                                }}>
                                    Close
                                </CButton>
                                <CButton type="submit" color="primary">
                                    Submit
                                </CButton>
                            </div>
                        </CForm>
                    </div>
                </div>}
        </div>}
        </>
    )
}

export default HowItWork
