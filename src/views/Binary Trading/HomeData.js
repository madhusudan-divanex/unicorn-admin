import React, { useEffect, useState } from 'react';
import {
    CButton,
    CCol,
    CFormInput,
    CFormLabel,
    CRow
} from '@coreui/react';
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Loader from '../../layout/loader';

function HomeData() {
    const token = JSON.parse(localStorage.getItem('token'));

    const [loading, setLoading] = useState(false);
    const [homeInfo, setHomeInfo] = useState({
        header: {
            image: null,
            preview: '',
            heading: '',
            subHeading: '',
            hindiHeading: '',
            hindiSubHeading: ''
        },
        featureHeading: '',
        featureDesc: '',
        hindiFeatureHeading: '',
        hindiFeatureDesc: '',
        accountInfo: {
            heading: '',
            subHeading: '',
            hindiHeading: '',
            hindiSubHeading: ''
        },
        demoAccount: {
            heading: '',
            subHeading: '',
            hindiHeading: '',
            hindiSubHeading: ''
        },
        faq: {
            heading: '',
            subHeading: '',
            hindiHeading: '',
            hindiSubHeading: ''
        },
        statusCounter: [{ statusValue: '', statusName: '' }]
    });

    async function getHomeData() {
        const res = await fetch(`${base_url}/get-home-data`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            setHomeInfo(result.homeData);
        } else {
            toast.error(result.message);
        }
    }

    useEffect(() => {
        getHomeData();
    }, []);

    const handleHomeChange = (e, section, index = null) => {
        const { name, value, files } = e.target;

        if (section === 'header') {
            if (name === 'image' && files[0]) {
                const file = files[0];
                const preview = URL.createObjectURL(file);
                setHomeInfo(prev => ({
                    ...prev,
                    header: {
                        ...prev.header,
                        image: file,
                        preview
                    }
                }));
            } else {
                setHomeInfo(prev => ({
                    ...prev,
                    header: {
                        ...prev.header,
                        [name]: value
                    }
                }));
            }
        } else if (section === 'accountInfo' || section === 'demoAccount' || section === 'faq') {
            setHomeInfo(prev => ({
                ...prev,
                [section]: {
                    ...prev[section],
                    [name]: value
                }
            }));
        } else {
            setHomeInfo(prev => ({ ...prev, [name]: value }));
        }
    };

    // ─── statusCounter handlers ───────────────────────────────────────────────

    const handleStatusCounterChange = (e, index) => {
        const { name, value } = e.target;
        const updated = [...homeInfo.statusCounter];
        updated[index] = { ...updated[index], [name]: value };
        setHomeInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    const addStatusCounter = () => {
        setHomeInfo(prev => ({
            ...prev,
            statusCounter: [...prev.statusCounter, { statusValue: '', statusName: '' }]
        }));
    };

    const removeStatusCounter = (index) => {
        const updated = homeInfo.statusCounter.filter((_, i) => i !== index);
        setHomeInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    // ─────────────────────────────────────────────────────────────────────────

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
        setLoading(true);
        const formData = new FormData();

        formData.append('featureHeading', homeInfo.featureHeading);
        formData.append('featureDesc', homeInfo.featureDesc);
        formData.append('hindiFeatureHeading', homeInfo.hindiFeatureHeading);
        formData.append('hindiFeatureDesc', homeInfo.hindiFeatureDesc);

        formData.append('header', JSON.stringify({
            heading: homeInfo.header.heading,
            subHeading: homeInfo.header.subHeading,
            hindiHeading: homeInfo.header.hindiHeading,
            hindiSubHeading: homeInfo.header.hindiSubHeading
        }));

        if (homeInfo.header.image) {
            formData.append('image', homeInfo.header.image);
        }

        formData.append('accountInfo', JSON.stringify(homeInfo.accountInfo));
        formData.append('demoAccount', JSON.stringify(homeInfo.demoAccount));
        formData.append('faq', JSON.stringify(homeInfo.faq));

        // statusCounter stringify karke send kar rahe hain
        formData.append('statusCounter', JSON.stringify(homeInfo.statusCounter));

        try {
            const res = await axios.post(`${base_url}/home-data`, formData, {
                headers: { 'Token': token }
            });
            const result = res.data;
            if (result.success) {
                toast.success('Data updated');
            } else {
                toast.error(result.message);
            }
        } catch (err) {
            toast.error('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {loading ? <Loader />
                : <div className='container-fluid mt-4'>
                    <div className='card'>
                        <div className='card-header'>
                            <h4 className='card-title mb-0'>Home Page Data</h4>
                        </div>
                        <div className='card-body'>
                            <form onSubmit={handleSubmit}>
                                <CRow className="mb-3">
                                    {/* Header */}
                                    <CCol sm={6}>
                                        <CFormLabel>Header Heading</CFormLabel>
                                        <CFormInput name="heading" value={homeInfo.header.heading} onChange={(e) => handleHomeChange(e, 'header')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Header Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiHeading" value={homeInfo.header.hindiHeading} onChange={(e) => handleHomeChange(e, 'header')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Header Sub Heading</CFormLabel>
                                        <CFormInput name="subHeading" value={homeInfo.header.subHeading} onChange={(e) => handleHomeChange(e, 'header')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Header Sub Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiSubHeading" value={homeInfo.header.hindiSubHeading} onChange={(e) => handleHomeChange(e, 'header')} required />
                                    </CCol>
                                    <CCol sm={12}>
                                        <CFormLabel>Header Image</CFormLabel>
                                        <CFormInput type="file" name="image" onChange={(e) => handleHomeChange(e, 'header')} />
                                        {homeInfo.header.preview && <img src={homeInfo.header.preview} style={{ maxWidth: '200px' }} />}
                                        {!homeInfo.header.preview && homeInfo.header.image && <img src={`${base_url}/${homeInfo.header.image}`} style={{ maxWidth: '200px' }} />}
                                    </CCol>

                                    {/* Feature */}
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Heading</CFormLabel>
                                        <CFormInput name="featureHeading" value={homeInfo.featureHeading} onChange={handleHomeChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiFeatureHeading" value={homeInfo.hindiFeatureHeading} onChange={handleHomeChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Description</CFormLabel>
                                        <CFormInput name="featureDesc" value={homeInfo.featureDesc} onChange={handleHomeChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Description in Hindi</CFormLabel>
                                        <CFormInput name="hindiFeatureDesc" value={homeInfo.hindiFeatureDesc} onChange={handleHomeChange} required />
                                    </CCol>

                                    {/* Account Info */}
                                    <CCol sm={6}>
                                        <CFormLabel>Account Info Heading</CFormLabel>
                                        <CFormInput name="heading" value={homeInfo.accountInfo.heading} onChange={(e) => handleHomeChange(e, 'accountInfo')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Account Info Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiHeading" value={homeInfo.accountInfo.hindiHeading} onChange={(e) => handleHomeChange(e, 'accountInfo')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Account Info Sub Heading</CFormLabel>
                                        <CFormInput name="subHeading" value={homeInfo.accountInfo.subHeading} onChange={(e) => handleHomeChange(e, 'accountInfo')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Account Info Sub Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiSubHeading" value={homeInfo.accountInfo.hindiSubHeading} onChange={(e) => handleHomeChange(e, 'accountInfo')} required />
                                    </CCol>

                                    {/* Demo Account */}
                                    <CCol sm={6}>
                                        <CFormLabel>Demo Account Heading</CFormLabel>
                                        <CFormInput name="heading" value={homeInfo.demoAccount.heading} onChange={(e) => handleHomeChange(e, 'demoAccount')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Demo Account Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiHeading" value={homeInfo.demoAccount.hindiHeading} onChange={(e) => handleHomeChange(e, 'demoAccount')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Demo Account Sub Heading</CFormLabel>
                                        <CFormInput name="subHeading" value={homeInfo.demoAccount.subHeading} onChange={(e) => handleHomeChange(e, 'demoAccount')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Demo Account Sub Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiSubHeading" value={homeInfo.demoAccount.hindiSubHeading} onChange={(e) => handleHomeChange(e, 'demoAccount')} required />
                                    </CCol>

                                    {/* FAQ */}
                                    <CCol sm={6}>
                                        <CFormLabel>FAQ Heading</CFormLabel>
                                        <CFormInput name="heading" value={homeInfo.faq.heading} onChange={(e) => handleHomeChange(e, 'faq')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>FAQ Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiHeading" value={homeInfo.faq.hindiHeading} onChange={(e) => handleHomeChange(e, 'faq')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>FAQ Sub Heading</CFormLabel>
                                        <CFormInput name="subHeading" value={homeInfo.faq.subHeading} onChange={(e) => handleHomeChange(e, 'faq')} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>FAQ Sub Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiSubHeading" value={homeInfo.faq.hindiSubHeading} onChange={(e) => handleHomeChange(e, 'faq')} required />
                                    </CCol>

                                    {/* ─── Status Counter ─────────────────────────────────────────── */}
                                    <CCol sm={12} className="mt-3">
                                        <h5>Status Counter</h5>
                                    </CCol>

                                    {homeInfo.statusCounter.map((item, index) => (
                                        <React.Fragment key={index}>
                                            <CCol sm={5}>
                                                <CFormLabel>Status Value #{index + 1}</CFormLabel>
                                                <CFormInput
                                                    name="statusValue"
                                                    value={item.statusValue}
                                                    placeholder="e.g. 500+"
                                                    onChange={(e) => handleStatusCounterChange(e, index)}
                                                    required
                                                />
                                            </CCol>
                                            <CCol sm={5}>
                                                <CFormLabel>Status Name #{index + 1}</CFormLabel>
                                                <CFormInput
                                                    name="statusName"
                                                    value={item.statusName}
                                                    placeholder="e.g. Happy Clients"
                                                    onChange={(e) => handleStatusCounterChange(e, index)}
                                                    required
                                                />
                                            </CCol>
                                            <CCol sm={2} className="d-flex align-items-end mb-1">
                                                {index !== 0 && (
                                                    <CButton
                                                        type="button"
                                                        color="danger"
                                                        onClick={() => removeStatusCounter(index)}
                                                    >
                                                        Remove
                                                    </CButton>
                                                )}
                                            </CCol>
                                        </React.Fragment>
                                    ))}

                                    <CCol sm={12} className="mt-2 mb-3">
                                        <CButton type="button" color="success" onClick={addStatusCounter}>
                                            + Add Status Counter
                                        </CButton>
                                    </CCol>
                                    {/* ────────────────────────────────────────────────────────────── */}

                                    {/* Buttons */}
                                    <div className='mt-5 d-flex justify-content-between'>
                                        <CCol xs={6} className="text-center">
                                            <CButton type="reset" color="secondary">Reset</CButton>
                                        </CCol>
                                        <CCol xs={6} className="text-center">
                                            <CButton type="submit" color="primary">Save Data</CButton>
                                        </CCol>
                                    </div>

                                </CRow>
                            </form>
                        </div>
                    </div>
                </div>}
        </>
    );
}

export default HomeData;