import React, { useEffect, useState } from 'react';
import {
    CButton,
    CCol,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CRow
} from '@coreui/react';
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiData, postApiData } from '../../services/api';
import Loader from '../../layout/loader';

const GeneralSetting = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const token = JSON.parse(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [generalSetting, setGeneralSetting] = useState({
        minTradeAmount: 20,
        maxTradeAmount: 10000,
        demoAmount: 7000,
        firstBonus: 30,
        profitPercent: 50,
        dollerToInr: 87,
        depositBonus: 0,
        commission: 0
    });

    // Fetch data
    const getGeneralSettingData = async () => {
        try {
            const result = await getApiData("get-website-setting");
            if (result.success) {
                setGeneralSetting(result.setting);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false)
        }
    };

    useEffect(() => {
        getGeneralSettingData();
    }, []);
    // Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        const isOwner = localStorage.getItem('isOwner') === "true";
        const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

        if (!isOwner) {
            if (!pData.includes('frontendData')) {
                toast.error("Permission denied");
                return;
            }
        }
        setLoading(true)
        try {
            const result = await postApiData("website-setting", generalSetting);

            if (result.success) {
                toast.success('General data saved');
                getGeneralSettingData();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false)
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setGeneralSetting(prev => ({
            ...prev,
            [name]: value,
        }))
    };



    return (
        <>
            {loading ? <Loader />
                : <div className='container-fluid mt-4'>
                    <div className='card'>
                        <div className='card-header'>
                            <h4 className='card-title mb-0'>General Setting</h4>
                        </div>
                        <div className='card-body'>
                            <form onSubmit={handleSubmit}>
                                <CRow className='mb-3'>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Min Trade Amount</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='minTradeAmount'
                                            value={generalSetting.minTradeAmount}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>
                                    {/* <CCol sm={6} className='mb-3'>
                                <CFormLabel>Max Trade Amount</CFormLabel>
                                <CFormInput
                                    type='text'
                                    name='maxTradeAmount'
                                    value={generalSetting.maxTradeAmount}
                                    onChange={handleChange}
                                    required
                                />
                            </CCol> */}

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Profit Percent</CFormLabel>
                                        <CFormInput name='profitPercent' type='number' min={0} max={100} required value={generalSetting.profitPercent} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Demo Wallet Amount</CFormLabel>
                                        <CFormInput name='demoAmount' type='text' required value={generalSetting.demoAmount} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>First Order Bonus (%)</CFormLabel>
                                        <CFormInput name='firstBonus' min={0} max={100} type='number' required value={generalSetting.firstBonus} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Deposit Bonus (%)</CFormLabel>
                                        <CFormInput name='depositBonus' min={0} max={100} type='number' required value={generalSetting.depositBonus} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>INR in 1 USD </CFormLabel>
                                        <CFormInput name='dollerToInr' min={0} type='number' required value={generalSetting.dollerToInr} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Commission % </CFormLabel>
                                        <CFormInput name='commission' min={0} max={100} type='number' required value={generalSetting.commission} onChange={handleChange} className='form-control' />
                                    </CCol>
                                    <div className='d-flex'>
                                        <CCol xs={6} className='text-center'>
                                            <CButton className='btn btn-secondary' onClick={getGeneralSettingData} type='button'>Reset</CButton>
                                        </CCol>

                                        <CCol xs={6} className='text-center'>
                                            <CButton className='btn btn-primary' type='submit'>Save Data</CButton>
                                        </CCol>
                                    </div>

                                </CRow>
                            </form>
                        </div>


                    </div>
                </div>}
        </>
    );
};

export default GeneralSetting;
