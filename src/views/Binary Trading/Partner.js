import React, { useEffect, useState } from 'react';
import {
    CButton,
    CCol,
    CFormInput,
    CFormLabel,
    CFormTextarea,
    CRow
} from '@coreui/react';
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { getApiData, postApiData } from '../../services/api';
import { object } from 'prop-types';
import Loader from '../../layout/loader';
function Partner() {
    const [loading, setLoading] = useState(false)

    const token = JSON.parse(localStorage.getItem('token'));
    const [partnerInfo, setPartnerInfo] = useState({
        header: {
            image: null,
            preview: '',
            heading: '',
            hindiHeading: "",
        },
        featureHeading: '',
        featureDesc: '',
        testimonialHeading: '',
        testimonialSubHeading: '',
        weHeading: '',
        howWorksHeading: '',
        hindiFeatureHeading: "",
        hindiFeatureDesc: "",
        hindiTestimonialHeading: "",
        hindiTestimonialSubHeading: "",
        hindiWeHeading: "",
        hindiHowWorksHeading: "",
        statusCounter: [{ statusValue: '', statusName: '' }]


    });

    // ─── statusCounter handlers ───────────────────────────────────────────────

    const handleStatusCounterChange = (e, index) => {
        const { name, value } = e.target;
        const updated = [...partnerInfo.statusCounter];
        updated[index] = { ...updated[index], [name]: value };
        setPartnerInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    const addStatusCounter = () => {
        setPartnerInfo(prev => ({
            ...prev,
            statusCounter: [...prev.statusCounter, { statusValue: '', statusName: '' }]
        }));
    };

    const removeStatusCounter = (index) => {
        const updated = partnerInfo.statusCounter.filter((_, i) => i !== index);
        setPartnerInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    async function getData() {
        const data = await getApiData('get-partner-data')
        if (data?.partnerData && Object.keys(data.partnerData).length > 0) {
            setPartnerInfo(data.partnerData);
        }

    }
    useEffect(() => {
        getData()
    }, [])
    const handlePartnerChange = (e) => {
        const { name, value, files } = e.target;

        if (name === 'image' && files[0]) {
            const file = files[0];
            const preview = URL.createObjectURL(file);
            setPartnerInfo(prev => ({
                ...prev,
                header: {
                    ...prev.header,
                    image: file,
                    preview
                }
            }));
        } else if (name === 'heading') {
            // Heading belongs to header
            setPartnerInfo(prev => ({
                ...prev,
                header: {
                    ...prev.header,
                    heading: value
                }
            }));
        } else if (name === 'hindiHeading') {
            // Heading belongs to header
            setPartnerInfo(prev => ({
                ...prev,
                header: {
                    ...prev.header,
                    hindiHeading: value
                }
            }));
        } else {
            // All other fields are at root level
            setPartnerInfo(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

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

        const formData = new FormData();
        formData.append('hindiFeatureHeading', partnerInfo.hindiFeatureHeading);
        formData.append('hindiFeatureDesc', partnerInfo.hindiFeatureDesc);
        formData.append('hindiHeading', partnerInfo.header.hindiHeading);

        formData.append('hindiTestimonialHeading', partnerInfo.hindiTestimonialHeading);
        formData.append('hindiTestimonialSubHeading', partnerInfo.hindiTestimonialSubHeading);
        formData.append('hindiWeHeading', partnerInfo.hindiWeHeading);
        formData.append('hindiHowWorksHeading', partnerInfo.hindiHowWorksHeading);


        if (partnerInfo.header.image) {
            formData.append('image', partnerInfo.header.image);
        }
        formData.append('featureHeading', partnerInfo.featureHeading);
        formData.append('featureDesc', partnerInfo.featureDesc);
        formData.append('heading', partnerInfo.header.heading);
        formData.append('testimonialHeading', partnerInfo.testimonialHeading);
        formData.append('testimonialSubHeading', partnerInfo.testimonialSubHeading);
        formData.append('weHeading', partnerInfo.weHeading);
        formData.append('howWorksHeading', partnerInfo.howWorksHeading);

        formData.append('statusCounter', JSON.stringify(partnerInfo.statusCounter));



        const result = await postApiData('partner-data', formData)
        if (result.success) {
            toast.success('Data updated')
            getData()
        }
        else {
            toast.error(result?.message)
            getData()
        }
        setLoading(false)

    };

    const addTestimonial = () => {
        setPartnerInfo(prev => ({
            ...prev,
            testimonial: [...prev.testimonial, { heading: '', subHeading: '', img: null, preview: '' }]
        }));
    };

    const removeTestimonial = (index) => {
        const updated = partnerInfo.testimonial.filter((_, i) => i !== index);
        setPartnerInfo(prev => ({ ...prev, testimonial: updated }));
    };

    return (
        <>
            {loading ? <Loader />
                : <div className='container-fluid mt-4'>
                    <div className='card'>
                        <div className='card-header'>
                            <h4 className='card-title mb-0'>Parnter Page Data</h4>
                        </div>
                        <div className='card-body'>
                            <form onSubmit={handleSubmit}>
                                <CRow className="mb-3">
                                    {/* Header */}
                                    <CCol sm={6}>
                                        <CFormLabel>Header Heading</CFormLabel>
                                        <CFormInput name="heading" value={partnerInfo.header.heading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Header Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiHeading" value={partnerInfo.header.hindiHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={12}>
                                        <CFormLabel>Header Image</CFormLabel>
                                        <CFormInput type="file" name="image" onChange={handlePartnerChange} />
                                        {partnerInfo.header.preview && <img src={partnerInfo.header.preview} style={{ maxWidth: '200px' }} />}
                                        {!partnerInfo.header.preview && partnerInfo.header.image && <img src={`${base_url}/${partnerInfo.header.image}`} style={{ maxWidth: '200px' }} />}
                                    </CCol>

                                    {/* Feature */}
                                    {/* <CCol sm={6}>
                                        <CFormLabel>Feature Heading</CFormLabel>
                                        <CFormInput name="featureHeading" value={partnerInfo.featureHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiFeatureHeading" value={partnerInfo.hindiFeatureHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Description</CFormLabel>
                                        <CFormTextarea rows={5} name="featureDesc" value={partnerInfo.featureDesc} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Feature Description in Hindi</CFormLabel>
                                        <CFormTextarea rows={5} name="hindiFeatureDesc" value={partnerInfo.hindiFeatureDesc} onChange={handlePartnerChange} required />
                                    </CCol> */}

                                    {/* Testimonial */}
                                    <CCol sm={6}>
                                        <CFormLabel>Testimonial Heading</CFormLabel>
                                        <CFormInput name="testimonialHeading" value={partnerInfo.testimonialHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Testimonial Heading in Hindi</CFormLabel>
                                        <CFormInput name="hindiTestimonialHeading" value={partnerInfo.hindiTestimonialHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Testimonial Description</CFormLabel>
                                        <CFormInput name="testimonialSubHeading" value={partnerInfo.testimonialSubHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Testimonial Description in Hindi</CFormLabel>
                                        <CFormInput name="hindiTestimonialSubHeading" value={partnerInfo.hindiTestimonialSubHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    {/* Testimonial */}
                                    <CCol sm={6}>
                                        <CFormLabel>Who we partner with Heading</CFormLabel>
                                        <CFormInput name="weHeading" value={partnerInfo.weHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Who we partner with Heading</CFormLabel>
                                        <CFormInput name="hindiWeHeading" value={partnerInfo.hindiWeHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>How It Work Heading </CFormLabel>
                                        <CFormInput name="howWorksHeading" value={partnerInfo.howWorksHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>How It Work Heading </CFormLabel>
                                        <CFormInput name="hindiHowWorksHeading" value={partnerInfo.hindiHowWorksHeading} onChange={handlePartnerChange} required />
                                    </CCol>
                                    {/* ─── Status Counter ─────────────────────────────────────────── */}
                                    <CCol sm={12} className="mt-3">
                                        <h5>Status Counter</h5>
                                    </CCol>

                                    {partnerInfo?.statusCounter?.map((item, index) => (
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
                                    <CCol xs={6} className="text-center">
                                        <CButton type="reset" color="secondary">Reset</CButton>
                                    </CCol>
                                    <CCol xs={6} className="text-center">
                                        <CButton type="submit" color="primary">Save Data</CButton>
                                    </CCol>
                                </CRow>
                            </form>
                        </div>
                    </div>
                </div>}
        </>
    )
}

export default Partner
