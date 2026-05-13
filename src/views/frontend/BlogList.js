import React, { useEffect, useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';
import { base_url } from '../../baseUrl';
import WidgetsDropdown from '../widgets/WidgetsDropdown';
import { toast } from 'react-toastify';
import CIcon from '@coreui/icons-react'
import {
    cilTrash,
    cilPencil,
} from '@coreui/icons'
import {
    CRow, CCol, CFormLabel, CFormInput, CFormSelect, CButton
} from '@coreui/react';
import Loader from '../../layout/loader';
import { deleteApiData, getApiData, getSecureApiData } from '../../services/api';

const colors = ["bg-danger", "bg-info", "bg-warning", "bg-primary", "bg-secondary", "bg-success"]; // Add more if needed

function BlogList() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [blogList, setBlogList] = useState([])
    const [levels, setLevels] = useState([])
    const [loading, setLoading] = useState(false)
    const [totalUsers, setTotalUsers] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPage, setTotalPage] = useState()
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        deposit: '',
        rateOfReturn: '',
        commissionDiscount: '',
        fundsWithdraw: '',
        maxTradeAmount: { ft: '', fx: '' },
        maxOpenPosition: { ft: '', fx: '' },
    });
    async function getAllBlogs() {
        try {
            const result = await getApiData(`blog/all?page=${currentPage}`)
            if (result.success) {

                setBlogList(result.blogs)
                setTotalPage(result.totalPage)


            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error)
        }
    }
    async function getUsersLevel() {
        try {
            const result = await getSecureApiData(`get-users-level`)
            if (result.success) {

                setLevels(result?.levelsWithUsers)
                setTotalUsers(result.totalUsers)

            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error)
        }
    }

    async function deleteBlog(id) {


        // setLoading(true)
        try {
            const result = await deleteApiData(`blog/delete/${id}`)
            if (result.success) {
                toast.success('Blog Deleted')

                getAllBlogs()
                setLoading(false)

            } else {
                toast.error(result.message);
            }
        } catch (error) {

        }
    }


    function handleEdit(item) {
        localStorage.setItem('planData', JSON.stringify(item))
    }
    useEffect(() => {
        getAllBlogs();
        getUsersLevel()
    }, []);



    return (
        <div className="container-fluid mt-4">
            {loading ? <Loader /> :
                <>

                    <div className="card mt-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Blogs list</h4>
                            <button className="btn btn-primary" type="button" onClick={() => {
                                navigate('/blog-data')
                            }}>
                                Add Blog
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">Heading</th>
                                            <th scope="col">Category</th>
                                            <th scope="col">Image</th>
                                            <th scope="col">Total Views</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {blogList?.length > 0 ? (
                                            blogList?.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{key + 1}</td>
                                                    <td>{item?.heading}</td>
                                                    <td>{item?.category}</td>
                                                    <td><img src={`${base_url}/${item?.image}`} alt="" width="50" height="50" /></td>
                                                    <td>{item?.totalViews}</td>
                                                    <td>
                                                        <Link to={`/blog-data?id=${item._id}`} className="btn btn-secondary btn-sm text-white mx-1" onClick={() => handleEdit(item)} ><CIcon icon={cilPencil} /></Link>
                                                        <button type='button' className='btn btn-danger btn-sm text-white' onClick={() => deleteBlog(item._id)}><CIcon icon={cilTrash} /></button></td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Blog found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </>
            }
        </div >
    );
}

export default BlogList;
