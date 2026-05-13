import React, { useEffect, useState } from 'react'
import Loader from '../../layout/loader'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilTrash } from '@coreui/icons'
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { getApiData, postApiData } from '../../services/api'

function Cms() {
    const token = JSON.parse(localStorage.getItem('token'))
    const user = JSON.parse(localStorage.getItem('user')) || ''
    const [cmsForm, setCmsForm] = useState({ page: '', content: '',hindiContent:'' })
    const [loading, setLoading] = useState(false)
    const [isEdit,setIsEdit]=useState(false)
    const [allCms, setAllCms] = useState([])
    const navigate = useNavigate()
    const [isCms, setIsCms] = useState(false)
    async function handleView(page) {
        setIsCms(true)
        setIsEdit(true)
        const pageData=allCms.find(item=>item.page==page).content
        const hindiData=allCms.find(item=>item.page==page).hindiContent
        setCmsForm({page:page,content:pageData,hindiContent:hindiData})

    }
    async function getCmsData() {
        const result = await getApiData('get-cms-data');
        if (result.success) {
            
            setAllCms(result.cmsData);
            
        } else {
            toast.error(result.message);
        }
    }
    async function handleCmsData(e) {
        e.preventDefault()
        if(cmsForm.page==''){
            toast.error("Please select a page")
            return
        }
        try {
            const result = await postApiData('cms-data',cmsForm)
            if (result.success) {
                getCmsData()
                toast.success(result.message);
                setCmsForm({ page: '', content: '' })
                setIsCms(false)
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            
        }
    }
    useEffect(() => {
        getCmsData();
    }, []);

    return (
        <div className="container-fluid">
            {loading ? <Loader /> :

                <div className="d-flex flex-column w-100">
                    {!isCms && <div className="card">
                        <div className="card-header d-flex justify-content-between">
                            <h4>Cms Management</h4>
                            {allCms.length < 3 && <button className="btn btn-primary" type="button" onClick={() => setIsCms(true)}>
                                Add Cms
                            </button>}
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope='col'>Page Name</th>
                                            <th scope="col">Created At</th>
                                            <th scope="col">Last Update</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allCms.length > 0 ? (
                                            allCms.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td>{item?.page}</td>
                                                    <td>{new Date(item?.createdAt).toLocaleString()}</td>
                                                    <td>{new Date(item?.updatedAt).toLocaleString()}</td>

                                                    <td className='d-flex justify-content-around'>
                                                        <Link onClick={() => handleView(item?.page)} className='btn btn-info btn-sm text-white' ><CIcon icon={cilInfo} /></Link>
                                                        {/* <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteSeo(item._id)}><CIcon icon={cilTrash} /></button> */}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Cms data found</td>
                                            </tr>
                                        )}


                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>}
                    {isCms &&
                        <div className="card">
                            <div className="card-header d-flex justify-content-between">
                                <h4>Cms Detail</h4>
                                <button className="btn btn-secondary" type="button" onClick={() => setIsCms(false)}>
                                    Go Back
                                </button>
                            </div>
                            <div className="card-body">
                                <form className="table table-responsive" onSubmit={handleCmsData}>
                                    <div className='mb-3'>
                                        <label className='form-label text-white'>Page Name</label>
                                        <select className='form-select' required value={cmsForm.page} onChange={(e)=>setCmsForm({...cmsForm,page:e.target.value})}>
                                            <option value=''>Select</option>
                                            <option value='terms-of-services'>Terms Of Services</option>
                                            <option value='privacy-policy'>Privacy Policy</option>
                                            {/* <option value='cookie-policy'>Cookie Policy</option> */}
                                        </select>
                                    </div>
                                    <div className='mb-3'>
                                        <label className='form-label text-white'>Content</label>
                                        <CKEditor
                                            editor={ClassicEditor}
                                            data={cmsForm.content}
                                            required
                                            config={{
                                                toolbar: [
                                                    'heading', '|',
                                                    'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                                                    'undo', 'redo'
                                                ],
                                                removePlugins: ['ImageUpload', 'EasyImage', 'MediaEmbed'],
                                            }}
                                            onChange={(event, editor) => {
                                                const data = editor.getData();
                                                setCmsForm(prev => ({ ...prev, content: data }));
                                            }}
                                        />
                                    </div>
                                    <div className='mb-3'>
                                        <label className='form-label text-white'>Hindi Content</label>
                                        <CKEditor
                                            editor={ClassicEditor}
                                            data={cmsForm.hindiContent}
                                            required
                                            config={{
                                                toolbar: [
                                                    'heading', '|',
                                                    'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                                                    'undo', 'redo'
                                                ],
                                                removePlugins: ['ImageUpload', 'EasyImage', 'MediaEmbed'],
                                            }}
                                            onChange={(event, editor) => {
                                                const data = editor.getData();
                                                setCmsForm(prev => ({ ...prev, hindiContent: data }));
                                            }}
                                        />
                                    </div>
                                    <div className='col-2'>
                                        <button type='submit' className='btn btn-primary'>Save Data</button>
                                    </div>
                                </form>
                            </div>
                        </div>}
                </div>


            }
        </div>
    )
}

export default Cms
