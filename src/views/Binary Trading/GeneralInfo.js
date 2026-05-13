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
import Loader from '../../layout/loader';

const GeneralInfo = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const token = JSON.parse(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [previewImg, setPreviewImg] = useState({ reviewImg: null, featureImg: null, faqImg: null, contactImg: null })
    const [generalInfo, setGeneralInfo] = useState({
        orgName: '',
        orgDesc: '',
        featureSubHeading: '',
        contactInfo: {
            contactHeading: '',
            contactDescription: '',
            hindiContactHeading: '',
            hindiContactDescription: '',
            phoneNumber: '',
            address: '',
            email: ''
        },
        socialNetwork: {
            instagram: '',
            facebook: '',
            twitter: '',
            socialHeading: '',
            hindiSocialHeading: ''
        },
        testimonial: {
            heading: '',
            subHeading: '',
            hindiHeading: '',
            hindiSubHeading: ''
        },
        copyright: '',
        hindiCopyright: '',
        faqDesc: '',
        reviewDesc: '',
        hindiOrgName: '',
        hindiOrgDesc: '',
        hindiFeatureSubHeading: '',
        hindiFaqDesc: '',
        hindiReviewDesc: '',
        reviewImg: null,
        featureImg: null,
        faqImg: null,
        contactImg: null,
        footerHeading: '',
        footerHindiHeading: '',
        footerSubHeading: '',
        footerSubHindiHeading: '',
        aboutPageHeading: '',
        aboutPageSubHeading: '',
        aboutPageHindiHeading: '',
        aboutPageHindiSubHeading: '',
        blogPageHeading: '',
        blogPageSubHeading: '',
        blogPageHindiHeading: '',
        blogPageHindiSubHeading: '',
        featureHeading: '',
        featureHindiHeading: '',
        statusCounter: [{ statusValue: '', statusName: '' }]

    });
    // ─── statusCounter handlers ───────────────────────────────────────────────

    const handleStatusCounterChange = (e, index) => {
        const { name, value } = e.target;
        const updated = [...generalInfo.statusCounter];
        updated[index] = { ...updated[index], [name]: value };
        setGeneralInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    const addStatusCounter = () => {
        setGeneralInfo(prev => ({
            ...prev,
            statusCounter: [...prev.statusCounter, { statusValue: '', statusName: '' }]
        }));
    };

    const removeStatusCounter = (index) => {
        const updated = generalInfo.statusCounter.filter((_, i) => i !== index);
        setGeneralInfo(prev => ({ ...prev, statusCounter: updated }));
    };

    // Fetch data
    const getGeneralInfoData = async () => {
        try {
            const res = await fetch(`${base_url}/get-general-data`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Token': token,
                },
            });
            const result = await res.json();
            if (result.success) {
                // setGeneralInfo(result.generalData);
                const data = result.generalData;
                setGeneralInfo({
                    ...data,
                    statusCounter: Array.isArray(data.statusCounter) && data.statusCounter.length > 0
                        ? data.statusCounter
                        : [{ statusValue: '', statusName: '' }]
                });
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
        getGeneralInfoData();
    }, []);
    // Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        const isOwner = localStorage.getItem('isOwner') === "true";
        const permissions = JSON.parse(
            localStorage.getItem('permissions') || "[]"
        );

        if (!isOwner && !permissions.includes('frontendData')) {
            toast.error("Permission denied");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            // Text fields
            const fields = [
                'orgName',
                'orgDesc',
                'faqDesc',
                'footerHeading',
                'footerHindiHeading',
                'footerSubHeading',
                'footerSubHindiHeading',
                'reviewDesc',
                'featureSubHeading',
                'copyright',
                'hindiCopyright',
                'hindiOrgName',
                'hindiOrgDesc',
                'hindiFaqDesc',
                'hindiReviewDesc',
                'hindiFeatureSubHeading',
                'aboutPageHeading',
                'aboutPageHindiHeading',
                'aboutPageSubHeading',
                'aboutPageHindiSubHeading',
                'blogPageHeading',
                'blogPageHindiHeading',
                'blogPageSubHeading',
                'blogPageHindiSubHeading',
                'featureHeading',
                'featureHindiHeading'
            ];

            fields.forEach((field) => {
                formData.append(field, generalInfo?.[field] || '');
            });

            // JSON fields
            const jsonFields = [
                'contactInfo',
                'socialNetwork',
                'testimonial',
                'statusCounter',
            ];

            jsonFields.forEach((field) => {
                formData.append(
                    field,
                    JSON.stringify(generalInfo?.[field] || [])
                );
            });

            // File fields
            const fileFields = [
                'reviewImg',
                'featureImg',
                'faqImg',
                'contactImg',
            ];

            fileFields.forEach((field) => {
                if (generalInfo?.[field] instanceof File) {
                    formData.append(field, generalInfo[field]);
                }
            });

            const res = await fetch(`${base_url}/general-data`, {
                method: 'POST',
                headers: {
                    Token: token,
                },
                body: formData,
            });

            const result = await res.json();

            if (result.success) {
                toast.success('General data saved');
                getGeneralInfoData();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        const keys = name.split('.');

        setGeneralInfo((prev) => {
            const updated = { ...prev };
            let nested = updated;

            for (let i = 0; i < keys.length - 1; i++) {
                const key = keys[i];
                if (!nested[key] || typeof nested[key] !== 'object') {
                    nested[key] = {};
                }
                nested = nested[key];
            }

            nested[keys[keys.length - 1]] = value;
            return updated;
        });
    };

    const handleImageChange = (e) => {
        const { name, type, files, value } = e.target;

        if (type === 'file') {
            const file = files[0];
            if (file) {
                setGeneralInfo((prev) => ({ ...prev, [name]: file }));

                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviewImg((prev) => ({ ...prev, [name]: reader.result }));
                };
                reader.readAsDataURL(file);
            }
        }
    };


    return (
        <>
            {loading ? <Loader />
                : <div className='container-fluid mt-4'>
                    <div className='card'>
                        <div className='card-header'>
                            <h4 className='card-title mb-0'>General Info</h4>
                        </div>
                        <div className='card-body'>
                            <form onSubmit={handleSubmit}>
                                <CRow className='mb-3'>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Organization Name</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='orgName'
                                            value={generalInfo.orgName}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Organization Name in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='hindiOrgName'
                                            value={generalInfo.hindiOrgName}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Organization Description</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='orgDesc'
                                            value={generalInfo.orgDesc}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Organization Description in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='orgDesc'
                                            value={generalInfo.orgDesc}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>

                                    {/* Contact Info */}
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Contact Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='contactInfo.contactHeading'
                                            required
                                            value={generalInfo.contactInfo?.contactHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Contact Heading in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='contactInfo.hindiContactHeading'
                                            required
                                            value={generalInfo.contactInfo?.hindiContactHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Contact Description</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='contactInfo.contactDescription'
                                            value={generalInfo.contactInfo?.contactDescription || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Contact Description in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='contactInfo.hindiContactDescription'
                                            value={generalInfo.contactInfo?.hindiContactDescription || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Phone Number</CFormLabel>
                                        <CFormInput
                                            required
                                            type='number'
                                            name='contactInfo.phoneNumber'
                                            value={generalInfo.contactInfo?.phoneNumber || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Email</CFormLabel>
                                        <CFormInput
                                            type='email'
                                            required
                                            name='contactInfo.email'
                                            value={generalInfo.contactInfo?.email || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Address</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='contactInfo.address'
                                            value={generalInfo.contactInfo?.address || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    {/* Social Network */}
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Instagram</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='socialNetwork.instagram'
                                            value={generalInfo.socialNetwork?.instagram || ''}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Facebook</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='socialNetwork.facebook'
                                            value={generalInfo.socialNetwork?.facebook || ''}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Twitter</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='socialNetwork.twitter'
                                            value={generalInfo.socialNetwork?.twitter || ''}
                                            onChange={handleChange}
                                            required
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Social Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='socialNetwork.socialHeading'
                                            value={generalInfo.socialNetwork?.socialHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Social Heading in Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='socialNetwork.hindiSocialHeading'
                                            value={generalInfo.socialNetwork?.hindiSocialHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>FAQ Description</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='faqDesc'
                                            value={generalInfo.faqDesc}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>FAQ Description in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='hindiFaqDesc'
                                            value={generalInfo.hindiFaqDesc}
                                            onChange={handleChange}
                                        />
                                    </CCol>

                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Review Description</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='reviewDesc'
                                            value={generalInfo.reviewDesc}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Review Description in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='hindiReviewDesc'
                                            value={generalInfo.hindiReviewDesc}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Service Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='featureHeading'
                                            value={generalInfo.featureHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Service Heading in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='featureHindiHeading'
                                            value={generalInfo.featureHindiHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Service Description</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='featureSubHeading'
                                            value={generalInfo.featureSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Service Description in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='hindiFeatureSubHeading'
                                            value={generalInfo.hindiFeatureSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>About Page Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='aboutPageHeading'
                                            value={generalInfo.aboutPageHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>About Page Heading in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='aboutPageHindiHeading'
                                            value={generalInfo.aboutPageHindiHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>About Page Sub Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='aboutPageSubHeading'
                                            value={generalInfo.aboutPageSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>About Page Sub Heading in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='aboutPageHindiSubHeading'
                                            value={generalInfo.aboutPageHindiSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Blog Page Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='blogPageHeading'
                                            value={generalInfo.blogPageHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Blog Page Heading in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='blogPageHindiHeading'
                                            value={generalInfo.blogPageHindiHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Blog Page Sub Heading </CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='blogPageSubHeading'
                                            value={generalInfo.blogPageSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Blog Page Sub Heading in hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='blogPageHindiSubHeading'
                                            value={generalInfo.blogPageHindiSubHeading}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Testimonial Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='testimonial.heading'
                                            value={generalInfo.testimonial?.heading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Testimonial Heading in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='testimonial.hindiHeading'
                                            value={generalInfo.testimonial?.hindiHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Testimonial SubHeading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='testimonial.subHeading'
                                            value={generalInfo.testimonial?.subHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Testimonial SubHeading in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            name='testimonial.hindiSubHeading'
                                            value={generalInfo.testimonial?.hindiSubHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Copyright</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='copyright'
                                            value={generalInfo.copyright}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Copyright in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='hindiCopyright'
                                            value={generalInfo.hindiCopyright}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Footer Heading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='footerHeading'
                                            value={generalInfo?.footerHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Footer Heading in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='footerHindiHeading'
                                            value={generalInfo?.footerHindiHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Footer SubHeading</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='footerSubHeading'
                                            value={generalInfo?.footerSubHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>
                                    <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Footer SubHeading in Hindi</CFormLabel>
                                        <CFormInput
                                            type='text'
                                            required
                                            name='footerSubHindiHeading'
                                            value={generalInfo?.footerSubHindiHeading || ''}
                                            onChange={handleChange}
                                        />
                                    </CCol>


                                    <h4>Images</h4>
                                    {/* <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Review Image</CFormLabel>
                                        <CFormInput
                                            type='file'
                                            name='reviewImg'
                                            onChange={handleImageChange}
                                        />
                                        {previewImg?.reviewImg && (
                                            <div className="mt-2">
                                                <img src={previewImg.reviewImg} alt="Review Preview" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                        {!previewImg?.reviewImg && (
                                            <div className="mt-2">
                                                <img src={`${base_url}/${generalInfo.reviewImg}`} alt="Review " style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                    </CCol> */}
                                    {/* <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Contact Image</CFormLabel>
                                        <CFormInput
                                            type='file'
                                            name='contactImg'
                                            onChange={handleImageChange}
                                        />
                                        {previewImg?.contactImg && (
                                            <div className="mt-2">
                                                <img src={previewImg.contactImg} alt="Contact Preview" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                        {!previewImg?.contactImg && (
                                            <div className="mt-2">
                                                <img src={`${base_url}/${generalInfo?.contactImg}`} alt="Contact " style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                    </CCol> */}

                                    {/* <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Feature Image </CFormLabel>
                                        <CFormInput
                                            type='file'
                                            name='featureImg'
                                            onChange={handleImageChange}
                                        />
                                        {previewImg?.featureImg && (
                                            <div className="mt-2">
                                                <img src={previewImg?.featureImg} alt="Feature Preview" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                        {!previewImg?.featureImg && generalInfo?.featureImg && (
                                            <div className="mt-2">
                                                <img src={`${base_url}/${generalInfo.featureImg}`} alt="Feature" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                    </CCol> */}
                                    {/* <CCol sm={6} className='mb-3'>
                                        <CFormLabel>Faq Image </CFormLabel>
                                        <CFormInput
                                            type='file'
                                            name='faqImg'
                                            onChange={handleImageChange}
                                        />
                                        {previewImg?.faqImg && (
                                            <div className="mt-2">
                                                <img src={previewImg?.faqImg} alt="Faq Preview" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                        {!previewImg?.faqImg && generalInfo?.faqImg && (
                                            <div className="mt-2">
                                                <img src={`${base_url}/${generalInfo?.faqImg}`} alt="Faq" style={{ maxHeight: '150px' }} />
                                            </div>
                                        )}
                                    </CCol> */}
                                    {/* ─── Status Counter ─────────────────────────────────────────── */}
                                    <CCol sm={12} className="mt-3">
                                        <h5>Status Counter</h5>
                                    </CCol>

                                    {generalInfo?.statusCounter?.map((item, index) => (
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

                                    <div className='d-flex'>
                                        <CCol xs={6} className='text-center'>
                                            <CButton className='btn btn-secondary' onClick={getGeneralInfoData} type='button'>Reset</CButton>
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

export default GeneralInfo;
