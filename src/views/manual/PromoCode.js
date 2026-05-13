import React, { useEffect, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { deleteApiData, getApiData, updateApiData } from '../../services/api';
import { CButton, CCol, CFormInput, CFormLabel, CFormSelect, CRow } from '@coreui/react';


function PromoCode() {
    const navigate = useNavigate()
    const [allPromos, setAllPromos] = useState([]);
    const [searchFilter, setSearchFilter] = useState('');
    const [filterPromo, setFilterPromo] = useState([]);
    const [isEdit, setIsEdit] = useState(false)
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const [promoForm, setPromoForm] = useState({ promoId: undefined, name: "", bonusPercentage: null, status: 'active' })

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    async function getAllPromos(page = 1) {

        const result = await getApiData(`get-promo?page=${page}&limit=${limit}`)
        if (result.success) {
            setAllPromos(result.promoData);
            setFilterPromo(result.promoData)
            setCurrentPage(page);
            setTotalPages(result.totalPages);

        } else {
            
            setAllPromos([])
            toast.error(result.message);
        }

    }
    useEffect(() => {
        if (searchFilter === '') {
            setFilterPromo(allPromos); // Reset to full list when search is cleared
            return;
        }
        const data = allPromos.filter(item =>
            item?.name?.toLowerCase().includes(searchFilter.toLowerCase())
        );
        setFilterPromo(data);
    }, [searchFilter, allPromos]);



    useEffect(() => {
        getAllPromos();

    }, []);
    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllPromos(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllPromos(currentPage + 1);
        }
    };

    async function handleDelete(id) {
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('deletePromo')) {
                toast.error("Permission denied");
                return;
            }
        }
        try {

            const result = await deleteApiData(`delete-promo/${id}`);
            if (result.success) {
                getAllPromos()
                toast.success('Promo deleted')
            } else {
                toast.error(result.message);
            }
        } catch (error) {

        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPromoForm(prevState => ({
            ...prevState,
            [name]: value
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('editPromo')) {
                toast.error("Permission denied");
                return;
            }
        }
        try {

            const result = await updateApiData('update-promo', promoForm);
            if (result.success) {
                getAllPromos()
                toast.success('Promo Code updated successfully');

            } else {
                toast.error(result.message);
            }
            setIsEdit(false)
        } catch (error) {
            ;
            toast.error(error?.message);
        }
    };
    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid mt-4">
                    {isEdit ?
                        <div className="card">
                            <div className="card-header">
                                <h4 className="card-title mb-0">Promo Code Detail</h4>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <CRow className="mb-3">
                                        <CCol sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label">
                                                Promo Code Name<span className="text-danger">*</span>
                                            </CFormLabel>
                                            <CFormInput
                                                type="text"
                                                required
                                                name="name"
                                                value={promoForm.name}
                                                onChange={handleChange}
                                            />
                                        </CCol>

                                        <CCol sm={12} className="mb-3">
                                            <CFormLabel htmlFor="usageLimit" className="form-label">
                                                Bonus Percentage <span className="text-danger">*</span>
                                            </CFormLabel>
                                            <CFormInput
                                                type="number"
                                                required
                                                min={0}
                                                max={100}
                                                name="bonusPercentage"
                                                value={promoForm.bonusPercentage}
                                                onChange={handleChange}
                                            />
                                        </CCol>
                                        <CCol sm={12} className="mb-3">
                                            <CFormLabel htmlFor="title" className="form-label">
                                                Status<span className="text-danger">*</span>
                                            </CFormLabel>
                                            <CFormSelect
                                                required
                                                name="status"
                                                value={promoForm.status}
                                                onChange={handleChange}
                                            >
                                                <option value="">-- Select Status --</option>
                                                <option value="active">Active</option>
                                                <option value="deactive">Deactive</option>
                                            </CFormSelect>
                                        </CCol>


                                        <CCol xs={6} className="text-center">
                                            <CButton className="btn btn-secondary" type="submit" onClick={() => navigate('/promo-code')}>
                                                Close
                                            </CButton>
                                        </CCol>
                                        <CCol xs={6} className="text-center">
                                            <CButton className="btn btn-primary" type="submit">
                                                Update Promo Code
                                            </CButton>
                                        </CCol>
                                    </CRow>
                                </form>
                            </div>
                        </div>
                        :
                        <>
                            <div className='card my-4'>
                                <div className="card-header">
                                    <div className='d-flex justify-content-between'>
                                        <h3>Promo Codes</h3>
                                        <button onClick={() => navigate('/create-promo')} className="btn btn-primary text-white">
                                            Create Promo
                                        </button>
                                        {/* <CSVLink className="btn btn-success text-white" data={filterPromo} filename={"promo-data.csv"}>
                                            Export to CSV
                                        </CSVLink> */}
                                    </div>
                                </div>
                                <div className="card-body">
                                    <div className="table table-responsive">
                                        <table className="table table-bordered ">
                                            <thead>
                                                <tr>
                                                    <th>Id</th>
                                                    <th>Name</th>
                                                    <th>Bonus Percentage</th>
                                                    <th>Usage</th>
                                                    <th>Status </th>
                                                    <th>Action </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filterPromo?.length > 0 ? (
                                                    filterPromo?.map((item, key) => (
                                                        <tr key={key}>
                                                            <td>{key + 1}</td>
                                                            <td>{item?.name}</td>
                                                            <td>{item?.bonusPercentage}</td>
                                                            <td>{item?.usageCount}</td>
                                                            <td className='text-capitalize'>
                                                                {/* <button type='button' onClick={() => handleAction(item?._id)} className={` text-capitalize mx-1 btn btn-${item?.status === "active" ? "success" : "danger"} btn-sm text-white`}> */}
                                                                {item?.status}
                                                                {/* </button> */}
                                                            </td>
                                                            <td className='d-flex '>
                                                                <button type="button" onClick={() => {
                                                                    setPromoForm({ ...item, promoId: item._id })
                                                                    setIsEdit(true)
                                                                }} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></button>
                                                                <button type='button' onClick={() => handleDelete(item?._id)} className={`mx-1 btn btn-danger btn-sm text-white`}>
                                                                    Delete
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="10" className="text-center">No promos found</td>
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
                            </div></>}
                </div>
            }
        </div>
    )
}
export default PromoCode