import React, { useEffect, useState } from 'react';
import {
    CRow, CCol, CFormLabel, CFormInput, CFormSelect, CButton
} from '@coreui/react';
import { useNavigate } from 'react-router-dom';
import { postApiData, updateApiData } from '../../services/api';
import { toast } from 'react-toastify';

const PlanInfo = () => {

    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        hindiName: '',
        hindiDescription: '',
        deposit: '',
        rateOfReturn: '',
        commissionDiscount: '',
        fundsWithdraw: '',
        maxTradeAmount: { ft: '', fx: '' },
        maxOpenPosition: { ft: '', fx: '' }
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData((prev) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    };
    useEffect(() => {
        if (localStorage.getItem('planData')) {
            const data = JSON.parse(localStorage.getItem('planData'))
            setFormData({ ...data, levelId: data._id })
        }
    }, [])

    const validate = () => {
        const errs = {};
        if (!formData.name) errs.name = "Name is required";
        if (!formData.description) errs.description = "Description is required";
        // if (!formData.deposit) errs.deposit = "Deposit is required";
        if (!formData.rateOfReturn) errs.rateOfReturn = "Rate of Return is required";
        if (!formData.fundsWithdraw) errs.fundsWithdraw = "Funds Withdraw priority is required";
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length !== 0) return;

        if (localStorage.getItem('planData')) {
            try {
                const isOwner = localStorage.getItem('isOwner') === "true";
                const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

                if (!isOwner) {
                    if (!pData.includes('editPlan')) {
                        toast.error("Permission denied");
                        return;
                    }
                }
                const result = await updateApiData(`update-level`, formData);
                if (result.success) {
                    toast.success('Level updated')
                    navigate('/plan')
                } else {
                    toast.error(result.message);
                }
            } catch (error) {
                
                toast.error(error)
            }
        }
        else {
            const isOwner = localStorage.getItem('isOwner') === "true";
            const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

            if (!isOwner) {
                if (!pData.includes('addPlan')) {
                    toast.error("Permission denied");
                    return;
                }
            }
            try {
                const result = await postApiData(`add-level`, formData);
                if (result.success) {
                    toast.success('Level created')
                    navigate('/plan')
                } else {
                    toast.error(result.message);
                }
            } catch (error) {
                
                toast.error(error)
            }
        }
    };

    return (
        <div className="container-fluid">
            <div className="card mb-5 user-info">
                <div className="card-body">
                    <div className='d-flex justify-content-between'>
                        <h4 className="mb-4">{localStorage.getItem('planData') ? 'Update Level' : 'Create New Level'}</h4>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <CRow>
                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Name <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="name" value={formData.name} onChange={handleChange} />
                                {errors.name && <small className="text-danger">{errors.name}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Description <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="description" value={formData.description} onChange={handleChange} />
                                {errors.description && <small className="text-danger">{errors.description}</small>}
                            </CCol>
                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Hindi Name <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="hindiName" value={formData?.hindiName} onChange={handleChange} />
                                {errors.hindiName && <small className="text-danger">{errors.hindiName}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Hindi Description <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="hindiDescription" value={formData.hindiDescription} onChange={handleChange} />
                                {errors.hindiDescription && <small className="text-danger">{errors.hindiDescription}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Deposit <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="deposit" type="number" value={formData.deposit} onChange={handleChange} />
                                {errors.deposit && <small className="text-danger">{errors.deposit}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Rate of Return (%) <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="rateOfReturn" type="number" value={formData.rateOfReturn} onChange={handleChange} />
                                {errors.rateOfReturn && <small className="text-danger">{errors.rateOfReturn}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Commission Discount (%)</CFormLabel>
                                <CFormInput name="commissionDiscount" type="number" value={formData.commissionDiscount} onChange={handleChange} />
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Funds Withdraw Priority <small className="text-danger">*</small></CFormLabel>
                                <CFormSelect name="fundsWithdraw" value={formData.fundsWithdraw} onChange={handleChange}>
                                    <option value="">Select</option>
                                    <option value="normal priority">Normal Priority</option>
                                    <option value="high priority">High Priority</option>
                                    <option value="top priority">Top Priority</option>
                                </CFormSelect>
                                {errors.fundsWithdraw && <small className="text-danger">{errors.fundsWithdraw}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Max Trade Amount (FT)</CFormLabel>
                                <CFormInput name="maxTradeAmount.ft" type="number" required value={formData.maxTradeAmount.ft} onChange={handleChange} />
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Max Trade Amount (FX)</CFormLabel>
                                <CFormInput name="maxTradeAmount.fx" type="number" required value={formData.maxTradeAmount.fx} onChange={handleChange} />
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Max Open Position (FT)</CFormLabel>
                                <CFormInput name="maxOpenPosition.ft" type="number" required value={formData.maxOpenPosition.ft} onChange={handleChange} />
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Max Open Position (FX)</CFormLabel>
                                <CFormInput name="maxOpenPosition.fx" type="number" required value={formData.maxOpenPosition.fx} onChange={handleChange} />
                            </CCol>
                        </CRow>

                        <div className="d-flex justify-content-between gap-2">
                            <CButton type="reset" color="secondary" variant="outline" onClick={() => navigate('/plan')}>
                                Back
                            </CButton>
                            <CButton type="submit" color="primary" disabled={submitting}>
                                {submitting ? 'Submitting...' : localStorage.getItem('planData') ? 'Update Level' : 'Create Level'}
                            </CButton>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PlanInfo;
