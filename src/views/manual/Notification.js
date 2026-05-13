import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { deleteApiData, getApiData, postApiData, updateApiData } from '../../services/api'
function AddNotification() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit, setIsEdit] = useState();
    const [loading, setLoading] = useState(false)
    const [toastForm, setToastForm] = useState({ title: "", hindiTitle: "", hindiDescription: "", id: "", releaseDate: undefined, description: "", photo: null, previewPhoto: null })
    const navigate = useNavigate()
    const [allToast, setAllToast] = useState([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 20;
    const handleChange = (e) => {
        const { name, value } = e.target;
        setToastForm(prevState => ({
            ...prevState,
            [name]: value
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");
        if (!isOwner) {
            if (!pData.includes('addNotification')) {
                toast.error("Permission denied");
                return;
            }
        }
        setLoading(true)
        const data = new FormData()
        data.append("title", toastForm.title)
        data.append("description", toastForm.description)
        data.append("hindiTitle", toastForm.hindiTitle)
        data.append("hindiDescription", toastForm.hindiDescription)
        data.append("releaseDate", toastForm.releaseDate)
        data.append("photo", toastForm.photo)
        try {
            const result = await postApiData("create-notification", data);
            if (result.success) {
                toast.success('Notification created successfully');
                setToastForm({
                    title: "", description: "", releaseDate: undefined
                });
                setIsEdit(false)
                setIsModalOpen(false)
                getAllToast()

                // navigate('/staff')
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            ;
            toast.error('An error occurred while creating the notificaion');
        }
    };
    async function getAllToast(page = 1) {
        const result = await getApiData(`get-notification?page=${page}&limit=${limit}`);
        if (result.success) {
            setAllToast(result.notificationData)
            setTimeout(() => {
                setLoading(false)
            }, 2000)
        } else {
            setLoading(false)
            toast.error(result.message);
        }
    }
    async function deleteToast(id) {
        const isOk = window.confirm('Are you sure to delete notification ?')
        if (!isOk) return;
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('addNotification')) {
                toast.error("Permission denied");
                return;
            }
        }
        setLoading(true)
        try {
            const result = await deleteApiData(`delete-notification/${id}`);
            if (result.success) {
                getAllToast()
                setLoading(false)
                toast.success("Notification Deleted")
            } else {
                toast.error(result.message);
            }
        } catch (error) {

        }
    }
    const updateToast = async (e) => {
        e.preventDefault()
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('editNotification')) {
                toast.error("Permission denied");
                return;
            }
        }
        setLoading(true)
        const data = new FormData()
        data.append("notificationId", toastForm.id)
        data.append("title", toastForm.title)
        data.append("description", toastForm.description)
        data.append("hindiTitle", toastForm.hindiTitle)
        data.append("hindiDescription", toastForm.hindiDescription)
        data.append("releaseDate", toastForm.releaseDate)
        data.append("photo", toastForm.photo)
        try {
            const result = await updateApiData(`update-notification`, data);
            if (result.success) {
                setIsEdit(false)
                setIsModalOpen(false)
                getAllToast()
                setLoading(false)
                toast.success('Notificaiton updated successfully');
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            ;
            toast.error('An error occurred while Updating the toast');
        }
    };
    useEffect(() => {
        getAllToast();
    }, []);
    function createNotification() {
        setToastForm({ title: "", id: "", releaseDate: undefined, description: "", photo: null, previewPhoto: null })
        setIsModalOpen(true)
    }
    function closeModal() {
        setIsEdit(false)
        setIsModalOpen(false)
    }
    function handleEdit(item) {
        setIsEdit(true)
        setIsModalOpen(true)
        setToastForm({
            title: item.title, hindiTitle: item.hindiTitle, id: item._id,
            description: item.description,
            hindiDescription: item.hindiDescription,
            releaseDate: new Date(item.releaseDate)?.toISOString().split('T')[0], photo: item.photo
        })
    }
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllToast(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllToast(currentPage + 1);
        }
    };

    return (
        <>{loading ? <Loader /> : <div className="container-fluid mt-4">

            {!isModalOpen && <div className="card mt-4">
                <div className="card-header d-flex justify-content-between">
                    <h4 className="card-title">Total Notification</h4>
                    <button className="btn btn-primary" type="button" onClick={() => createNotification()}>
                        Create Notification
                    </button>
                </div>
                <div className="card-body">
                    <div className="table table-responsive">
                        <table className="table table-bordered ">
                            <thead>
                                <tr>
                                    <th scope="col">ID</th>
                                    <th scope="col">Title</th>
                                    <th scope="col">Description</th>
                                    <th scope="col">Release Date</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allToast.length > 0 ? (
                                    allToast.map((item, key) => (
                                        <tr key={key}>
                                            <td scope="row">{key + 1}</td>
                                            <td>{item?.title}</td>
                                            <td>{item?.description?.length > 30 ? item?.description?.slice(0, 30) + '...' :
                                                item?.description}</td>
                                            <td>{new Date(item?.releaseDate)?.toDateString()}</td>
                                            <td>
                                                <Link to='' className="btn btn-secondary btn-sm text-white mx-1" onClick={() => handleEdit(item)} ><CIcon icon={cilPencil} /></Link>
                                                <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteToast(item._id)}><CIcon icon={cilTrash} /></button></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6">No Notificaton found</td>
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
            </div>}
            {isModalOpen && <div className='container-fluid mt-4'>
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title mb-0">{isEdit ? 'Edit Notification' : 'Add Notification'}</h4>
                    </div>
                    <div className="card-body">
                        <form onSubmit={isEdit ? updateToast : handleSubmit}>
                            <CRow className="mb-3">
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label">Notification Title<span className="text-danger">*</span> </CFormLabel>
                                    <CFormInput type="text" required name="title" value={toastForm.title} onChange={handleChange} />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label">Notification Title in Hindi<span className="text-danger">*</span> </CFormLabel>
                                    <CFormInput type="text" required name="hindiTitle" value={toastForm.hindiTitle} onChange={handleChange} />
                                </CCol>

                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="date" className="form-label">Release Date<span className="text-danger">*</span> </CFormLabel>
                                    <CFormInput type="date" required name="releaseDate" min={!isEdit && new Date().toISOString().split('T')[0]} value={toastForm.releaseDate} onChange={handleChange} />
                                </CCol>
                                <CCol sm={6} className="mb-3">
                                    <CFormLabel htmlFor="title" className="form-label">
                                        Image <span className="text-danger">*</span>
                                    </CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="photo"
                                        required={isEdit ? false : true}
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                setToastForm({ ...toastForm, photo: file, previewPhoto: URL.createObjectURL(file) });

                                            }
                                        }}
                                    />
                                </CCol>
                                {toastForm.previewPhoto &&
                                    <div>
                                        <img
                                            src={toastForm.previewPhoto}
                                            width={'352px'}
                                            height={'180px'}
                                            alt='Preview'
                                        />
                                    </div>
                                }
                                {!toastForm.previewPhoto && toastForm.photo &&
                                    <div>
                                        <img
                                            src={`${base_url}/${toastForm.photo}`}
                                            width={'352px'}
                                            height={'180px'}
                                            alt='Preview'
                                        />
                                    </div>
                                }
                                <CCol sm={12} className="my-3">
                                    <CFormLabel htmlFor="description" className="form-label">Notification description<span className="text-danger">*</span> </CFormLabel>
                                    <CFormTextarea id="exampleFormControlTextarea1" required name="description" value={toastForm.description} onChange={handleChange} rows={3}></CFormTextarea>
                                </CCol>
                                <CCol sm={12} className="my-3">
                                    <CFormLabel htmlFor="description" className="form-label">Notification description in Hindi<span className="text-danger">*</span> </CFormLabel>
                                    <CFormTextarea id="exampleFormControlTextarea1" required name="hindiDescription" value={toastForm.hindiDescription} onChange={handleChange} rows={3}></CFormTextarea>
                                </CCol>

                                <CCol xs={6} className="text-center">
                                    <CButton className="btn btn-secondary" type="submit" onClick={() => closeModal()}>Close</CButton>
                                </CCol>
                                <CCol xs={6} className="text-center">
                                    <CButton className="btn btn-primary" type="submit">{isEdit ? 'Save Changes' : 'Add Notification'}</CButton>
                                </CCol>
                            </CRow>
                        </form>
                    </div>
                </div>
            </div>}

        </div>
        }
        </>
    )
}

export default AddNotification