import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { base_url } from '../../baseUrl'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { postApiData } from '../../services/api'
function CreatePromocode() {
    const user=localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loading,setLoading]=useState(false)
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit,setIsEdit]=useState();
    const [allPromo, setAllPromo] = useState([])
    const [promoForm, setPromoForm] = useState({ name: "", bonusPercentage:null, })
    const navigate = useNavigate()
  
   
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
            if (!pData.includes('addPromo')) {
                toast.error("Permission denied");
                return;
            }
        }
        try {
            const result = await postApiData('create-promo',promoForm);
            if (result.success) {
                toast.success('Promo Code created successfully');               
                navigate('/promo-code')
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            ;
            toast.error(error.message);
        }
    };
    return (
        <>{loading ? <Loader/> :<div className="container-fluid mt-4">
             
           <div className='container-fluid mt-4'>
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title mb-0">Add Promo Code</h4>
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
                
                                <CCol xs={6} className="text-center">
                                    <CButton className="btn btn-secondary" type="submit" onClick={()=>navigate('/promo-code')}>
                                        Close
                                    </CButton>
                                </CCol>
                                <CCol xs={6} className="text-center">
                                    <CButton className="btn btn-primary" type="submit">
                                        Add PromoCode
                                    </CButton>
                                </CCol>
                            </CRow>
                        </form>
                    </div>
                </div>
            </div>

        </div>}
        </>
    )
}

export default CreatePromocode