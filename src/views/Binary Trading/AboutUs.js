import React, { useEffect, useState } from 'react'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'

import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../../layout/loader';

const AboutUs = () => {
    const token = JSON.parse(localStorage.getItem('token'));
    const navigate = useNavigate()
    const [aboutUsData, setAboutUsData] = useState({
        aboutHeading: "",
        aboutDesc: "",
        hindiAboutHeading: "",
        hindiAboutDesc: "",
        aboutPhoto_preview: "",
        aboutPhoto: "",
        aboutInfo: {
            image: "",
            image_preview: "",
            heading: "",
            desc: "",
            hindiHeading: "",
            hindiDesc: "",
        },
        quoteHeading: "",
        platFormWorkHeading: "",
        modernPlatForm: "",
        hindiQuoteHeading: "",
        hindiPlatFormWorkHeading: "",
        hindiModernPlatForm: "",
        modernPeople: [{ hindi: "", english: "" }],
        aboutSection: {
            photo: "",
            photo_preview: "",
            heading: "",
            hindiHeading: ""
        },
        coreValueHeading: "",
        coreValueHindiHeading: "",
    });

    const [loading, setLoading] = useState(false);

    async function getAboutData() {
        const res = await fetch(`${base_url}/get-about`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            setAboutUsData(result.aboutData)
            setLoading(false)
        } else {
            toast.error(result.message);
        }
    }

    useEffect(() => {
        getAboutData()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAboutUsData({ ...aboutUsData, [name]: value });
    };

    const handleNestedChange = (parent, field, value) => {
        setAboutUsData({
            ...aboutUsData,
            [parent]: {
                ...aboutUsData[parent],
                [field]: value,
            },
        });
    };
    const handleAboutPhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setAboutUsData(prev => ({
                ...prev,
                aboutPhoto: file,
                aboutPhoto_preview: reader.result,
            }));
        };
        reader.readAsDataURL(file);
    };
    const handleImageChange = (e, parent, field) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setAboutUsData((prev) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [field]: file,
                    [`${field}_preview`]: reader.result,
                },
            }));
        };
        reader.readAsDataURL(file);
    };

    const handleArrayImageChange = (e, field, index) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const updatedArray = [...aboutUsData[field]];
            updatedArray[index] = {
                ...updatedArray[index],
                image: file,
                image_preview: reader.result,
            };
            setAboutUsData({ ...aboutUsData, [field]: updatedArray });
        };
        reader.readAsDataURL(file);
    };

    // const handleUserImageChange = (e, index) => {
    //     const file = e.target.files[0];
    //     if (!file) return;
    //     const reader = new FileReader();
    //     reader.onloadend = () => {
    //         const updatedArray = [...aboutUsData.platFormUser];
    //         updatedArray[index] = {
    //             ...updatedArray[index],
    //             photo: file,
    //             photo_preview: reader.result,
    //         };
    //         setAboutUsData({ ...aboutUsData, platFormUser: updatedArray });
    //     };
    //     reader.readAsDataURL(file);
    // };

    const handleArrayChange = (field, index, key, value) => {
        const updatedArray = [...aboutUsData[field]];
        updatedArray[index][key] = value;
        setAboutUsData({ ...aboutUsData, [field]: updatedArray });
    };

    const handleArrayAdd = (field, newItem) => {
        setAboutUsData({ ...aboutUsData, [field]: [...aboutUsData[field], newItem] });
    };

    const handleArrayRemove = (field, index) => {
        const updatedArray = [...aboutUsData[field]];
        updatedArray.splice(index, 1);
        setAboutUsData({ ...aboutUsData, [field]: updatedArray });
    };

    const handleModernPeopleChange = (index, field, value) => {
        const updatedPeople = [...aboutUsData.modernPeople];
        updatedPeople[index] = {
            ...updatedPeople[index],
            [field]: value,
        };
        setAboutUsData({ ...aboutUsData, modernPeople: updatedPeople });
    };


    const addModernPerson = () => {
        setAboutUsData({ ...aboutUsData, modernPeople: [...aboutUsData.modernPeople, ""] });
    };

    const removeModernPerson = (index) => {
        const updatedPeople = [...aboutUsData.modernPeople];
        updatedPeople.splice(index, 1);
        setAboutUsData({ ...aboutUsData, modernPeople: updatedPeople });
    };

    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        // Main fields
        if (!aboutUsData.aboutHeading.trim()) newErrors.aboutHeading = "About Heading is required";
        if (!aboutUsData.aboutPhoto) newErrors.aboutPhoto = "About Photo is required";
        if (!aboutUsData.aboutDesc.trim()) newErrors.aboutDesc = "About Description is required";
        if (!aboutUsData.quoteHeading.trim()) newErrors.quoteHeading = "Quote Heading is required";
        if (!aboutUsData.platFormWorkHeading.trim()) newErrors.platFormWorkHeading = "Platform Work Heading is required";
        if (!aboutUsData.modernPlatForm.trim()) newErrors.modernPlatForm = "Modern Platform is required";
        // About Info
        if (!aboutUsData.aboutInfo.heading.trim()) newErrors.aboutInfo_heading = "About Info Heading is required";
        if (!aboutUsData.aboutInfo.desc.trim()) newErrors.aboutInfo_desc = "About Info Description is required";
        if (!aboutUsData.aboutInfo.hindiHeading.trim()) newErrors.aboutInfo_headingHeading = "About Info Heading is required";
        if (!aboutUsData.aboutInfo.hindiDesc.trim()) newErrors.aboutInfo_hindiDesc = "About Info Description is required";
        if (!aboutUsData.aboutInfo.image && !aboutUsData.aboutInfo.image_preview) newErrors.aboutInfo_image = "About Info Image is required";

        // About Section
        if (!aboutUsData.aboutSection.heading.trim()) newErrors.aboutSection_heading = "About Section Heading is required";
        if (!aboutUsData.aboutSection.photo && !aboutUsData.aboutSection.photo_preview) newErrors.aboutSection_photo = "About Section Photo is required";



        // Modern People
        // aboutUsData.modernPeople.forEach((person, index) => {
        //     if (!person.trim()) newErrors[`modernPeople_${index}`] = "This field is required";
        // });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            toast.error("Please fill all required fields correctly");
            return;
        }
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
            const formData = new FormData();

            // Append simple fields
            formData.append('aboutHeading', aboutUsData.aboutHeading);
            formData.append('aboutDesc', aboutUsData.aboutDesc);
            formData.append('quoteHeading', aboutUsData.quoteHeading);
            formData.append('platFormWorkHeading', aboutUsData.platFormWorkHeading);
            formData.append('hindiAboutHeading', aboutUsData.hindiAboutHeading);
            formData.append('hindiAboutDesc', aboutUsData.hindiAboutDesc);

            formData.append('modernPlatForm', aboutUsData.modernPlatForm);
            formData.append('hindiQuoteHeading', aboutUsData.hindiQuoteHeading);
            formData.append('hindiPlatFormWorkHeading', aboutUsData.hindiPlatFormWorkHeading);
            formData.append('hindiModernPlatForm', aboutUsData.hindiModernPlatForm);
            // Append aboutInfo fields
            formData.append('aboutInfoHeading', aboutUsData.aboutInfo.heading);
            formData.append('aboutInfoDesc', aboutUsData.aboutInfo.desc);
            formData.append('hindiAboutInfoHeading', aboutUsData.aboutInfo.hindiHeading);
            formData.append('hindiAboutInfoDesc', aboutUsData.aboutInfo.hindiDesc);
            if (aboutUsData.aboutInfo.image instanceof File) {
                formData.append('aboutInfoImage', aboutUsData.aboutInfo.image);
            }

            // Append aboutSection fields
            formData.append('aboutSectionHeading', aboutUsData.aboutSection.heading);
            formData.append('hindiAboutSectionHeading', aboutUsData.aboutSection.hindiHeading);
            if (aboutUsData.aboutSection.photo instanceof File) {
                formData.append('aboutSectionPhoto', aboutUsData.aboutSection.photo);
            }

            if (aboutUsData.aboutPhoto instanceof File) {
                formData.append('aboutPhoto', aboutUsData.aboutPhoto);
            }
            formData.append('modernPeople', JSON.stringify(aboutUsData?.modernPeople || []));

            formData.append('coreValueHeading', aboutUsData.coreValueHeading);
            formData.append('coreValueHindiHeading', aboutUsData.coreValueHindiHeading);
            const res = await fetch(`${base_url}/about-data`, {
                method: 'POST',
                headers: {
                    'Token': token
                },
                body: formData
            });
            const result = await res.json();
            if (result.success) {
                toast.success(result.message);
                getAboutData();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("An error occurred while saving");

        } finally {
            setLoading(false)
        }
    };

    const handleReset = () => {
        getAboutData();
    };


    return (
        <>
            {loading ? <Loader />
                : <div className='container-fluid my-4'>
                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title mb-0">About Us Data</h4>
                        </div>
                        <div className="card-body">
                            <CForm onSubmit={handleSubmit} onReset={handleReset}>
                                {/* Main About Section */}
                                <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>Main About Section</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={12}>
                                        <CFormLabel>About Photo <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="file"
                                            name="aboutPhoto"
                                            // value={aboutUsData.aboutPhoto}
                                            onChange={handleAboutPhotoChange}
                                        />
                                        {aboutUsData.aboutPhoto_preview && (
                                            <img
                                                src={aboutUsData.aboutPhoto_preview}
                                                alt="Preview"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {aboutUsData?.aboutPhoto && (
                                            <img
                                                src={`${base_url}/${aboutUsData.aboutPhoto}`}
                                                alt="img"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {errors.aboutPhoto && <small className="text-danger">{errors.aboutPhoto}</small>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>About Heading <span className='text-danger'>*</span> </CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="aboutHeading"
                                            value={aboutUsData.aboutHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.aboutHeading && <small className="text-danger">{errors.aboutHeading}</small>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>About Heading in Hindi <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="hindiAboutHeading"
                                            value={aboutUsData.hindiAboutHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.hindiAboutHeading && <small className="text-danger">{errors.hindiAboutHeading}</small>}
                                    </CCol>

                                    <CCol sm={12} className="mt-3">
                                        <CFormLabel>About Description <span className='text-danger'>*</span></CFormLabel>
                                        <CFormTextarea
                                            name="aboutDesc"
                                            rows={5}
                                            value={aboutUsData.aboutDesc}
                                            onChange={handleChange}
                                        />
                                        {errors.aboutDesc && <small className="text-danger">{errors.aboutDesc}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mt-3">
                                        <CFormLabel>About Description in Hindi <span className='text-danger'>*</span></CFormLabel>
                                        <CFormTextarea
                                            name="hindiAboutDesc"
                                            rows={5}
                                            required
                                            value={aboutUsData.hindiAboutDesc}
                                            onChange={handleChange}
                                        />
                                        {errors.hindiAboutDesc && <small className="text-danger">{errors.hindiAboutDesc}</small>}
                                    </CCol>
                                </CRow>

                                {/* About Info Section */}
                                <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>About Info Section</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={6} md={6}>
                                        <CFormLabel>About Info Heading <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={aboutUsData.aboutInfo.heading}
                                            onChange={(e) => handleNestedChange('aboutInfo', 'heading', e.target.value)}
                                        />
                                        {errors.aboutInfo_heading && <small className="text-danger">{errors.aboutInfo_heading}</small>}
                                    </CCol>
                                    <CCol sm={6} md={6}>
                                        <CFormLabel>About Info Heading in Hindi<span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={aboutUsData.aboutInfo.hindiHeading}
                                            onChange={(e) => handleNestedChange('aboutInfo', 'hindiHeading', e.target.value)}
                                        />
                                        {errors.aboutInfo_hindiHeading && <small className="text-danger">{errors.aboutInfo_hindiHeading}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mt-3">
                                        <CFormLabel>About Info Description<span className='text-danger'>*</span></CFormLabel>
                                        <CFormTextarea
                                            rows={3}
                                            value={aboutUsData.aboutInfo.desc}
                                            onChange={(e) => handleNestedChange('aboutInfo', 'desc', e.target.value)}
                                        />
                                        {errors.aboutInfo_desc && <small className="text-danger">{errors.aboutInfo_desc}</small>}
                                    </CCol>
                                    <CCol sm={12} className="mt-3">
                                        <CFormLabel>About Info Description in Hindi<span className='text-danger'>*</span></CFormLabel>
                                        <CFormTextarea
                                            rows={3}
                                            value={aboutUsData.aboutInfo.hindiDesc}
                                            onChange={(e) => handleNestedChange('aboutInfo', 'hindiDesc', e.target.value)}
                                        />
                                        {errors.aboutInfo_hindiDesc && <small className="text-danger">{errors.aboutInfo_hindiDesc}</small>}
                                    </CCol>
                                    <CCol sm={12} md={6}>
                                        <CFormLabel>About Info Image<span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="file"
                                            onChange={(e) => handleImageChange(e, 'aboutInfo', 'image')}
                                        />
                                        {aboutUsData?.aboutInfo?.image && (
                                            <img
                                                src={`${base_url}/${aboutUsData.aboutInfo?.image}`}
                                                alt="img"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {aboutUsData.aboutInfo.image_preview && (
                                            <img
                                                src={aboutUsData.aboutInfo.image_preview}
                                                alt="Preview"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {errors.aboutInfo_image && <small className="text-danger">{errors.aboutInfo_image}</small>}
                                    </CCol>
                                </CRow>


                                {/* Quote Section */}
                                {/* <CRow className="mb-4">
                            <CCol sm={12}>
                                <h5>Quote Section</h5>
                                <hr />
                            </CCol>
                            <CCol sm={6}>
                                <CFormLabel>Quote Heading <span className='text-danger'>*</span></CFormLabel>
                                <CFormInput
                                    type="text"
                                    name="quoteHeading"
                                    value={aboutUsData.quoteHeading}
                                    onChange={handleChange}
                                />
                                {errors.quoteHeading && <small className="text-danger">{errors.quoteHeading}</small>}
                            </CCol>
                            <CCol sm={6}>
                                <CFormLabel>Quote Heading in Hindi <span className='text-danger'>*</span></CFormLabel>
                                <CFormInput
                                    type="text"
                                    name="hindiQuoteHeading"
                                    value={aboutUsData.hindiQuoteHeading}
                                    onChange={handleChange}
                                />
                                {errors.hindiQuoteHeading && <small className="text-danger">{errors.hindiQuoteHeading}</small>}
                            </CCol>
                        </CRow> */}



                                {/* About Section */}
                                {/* <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>About Section</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={12} md={6}>
                                        <CFormLabel>About Section Heading <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={aboutUsData.aboutSection.heading}
                                            onChange={(e) => handleNestedChange('aboutSection', 'heading', e.target.value)}
                                        />
                                        {errors.aboutSection_heading && <small className="text-danger">{errors.aboutSection_heading}</small>}
                                    </CCol>
                                    <CCol sm={12} md={6}>
                                        <CFormLabel>About Section Heading in Hindi<span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            value={aboutUsData.aboutSection.hindiHeading}
                                            onChange={(e) => handleNestedChange('aboutSection', 'hindiHeading', e.target.value)}
                                        />
                                        {errors.aboutSection_hindiHeading && <small className="text-danger">{errors.aboutSection_hindiHeading}</small>}
                                    </CCol>
                                    <CCol sm={12} md={6}>
                                        <CFormLabel>About Section Photo <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="file"
                                            onChange={(e) => handleImageChange(e, 'aboutSection', 'photo')}
                                        />
                                        {aboutUsData?.aboutSection?.photo && (
                                            <img
                                                src={`${base_url}/${aboutUsData.aboutSection?.photo}`}
                                                alt="img"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {aboutUsData.aboutSection.photo_preview && (
                                            <img
                                                src={aboutUsData.aboutSection.photo_preview}
                                                alt="Preview"
                                                className="img-thumbnail mt-2"
                                                style={{ maxWidth: '150px' }}
                                            />
                                        )}
                                        {errors.aboutSection_photo && <small className="text-danger">{errors.aboutSection_photo}</small>}
                                    </CCol>
                                </CRow> */}
                                {/* Platform Work Heading */}
                                <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>Platform Work Heading</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Platform Work Heading <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="platFormWorkHeading"
                                            value={aboutUsData.platFormWorkHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.platFormWorkHeading && <small className="text-danger">{errors.platFormWorkHeading}</small>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Platform Work Heading in Hindi <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="hindiPlatFormWorkHeading"
                                            value={aboutUsData.hindiPlatFormWorkHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.hindiPlatFormWorkHeading && <small className="text-danger">{errors.hindiPlatFormWorkHeading}</small>}
                                    </CCol>
                                </CRow>
                                {/* Modern Platform */}
                                {/* <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>Modern Platform</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Modern Platform Text <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="modernPlatForm"
                                            value={aboutUsData.modernPlatForm}
                                            onChange={handleChange}
                                        />
                                        {errors.modernPlatForm && <small className="text-danger">{errors.modernPlatForm}</small>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Modern Platform Text in Hindi <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="hindiModernPlatForm"
                                            value={aboutUsData.hindiModernPlatForm}
                                            onChange={handleChange}
                                        />
                                        {errors.hindiModernPlatForm && <small className="text-danger">{errors.hindiModernPlatForm}</small>}
                                    </CCol>
                                </CRow> */}

                                {/* Modern People */}
                                {/* <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>Modern People</h5>
                                        <hr />
                                    </CCol>
                                    {aboutUsData.modernPeople.map((item, index) => (
                                        <CCol sm={12} md={12} key={index} className="mb-3">
                                            <CFormLabel>Data English #{index + 1} <span className='text-danger'>*</span></CFormLabel>
                                            <div className="d-flex">
                                                <CFormTextarea
                                                    rows={3}
                                                    value={item?.english}
                                                    name='english'
                                                    onChange={(e) => handleModernPeopleChange(index, 'english', e.target.value)}
                                                />
                                            </div>

                                            <CFormLabel>Data Hindi #{index + 1} <span className='text-danger'>*</span></CFormLabel>
                                            <div className="d-flex">
                                                <CFormTextarea
                                                    rows={3}
                                                    value={item?.hindi}
                                                    name='hindi'
                                                    onChange={(e) => handleModernPeopleChange(index, 'hindi', e.target.value)}
                                                />
                                            </div>

                                            {index !== 0 && (
                                                <CButton
                                                    color="danger"
                                                    size="sm"
                                                    onClick={() => removeModernPerson(index)}
                                                    className="ms-2"
                                                >
                                                    Remove
                                                </CButton>
                                            )}

                                            {errors[`modernPeople_${index}`] && (
                                                <small className="text-danger">{errors[`modernPeople_${index}`]}</small>
                                            )}
                                        </CCol>
                                    ))}

                                    <CCol xs={12} className="mt-3">
                                        <CButton color="success" onClick={addModernPerson}>
                                            Add Modern Person
                                        </CButton>
                                    </CCol>
                                </CRow> */}

                                {/* Platform Work Heading */}
                                <CRow className="mb-4">
                                    <CCol sm={12}>
                                        <h5>Core Value</h5>
                                        <hr />
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Heading <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="coreValueHeading"
                                            value={aboutUsData.coreValueHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.coreValueHeading && <small className="text-danger">{errors.coreValueHeading}</small>}
                                    </CCol>
                                    <CCol sm={6}>
                                        <CFormLabel>Heading in Hindi <span className='text-danger'>*</span></CFormLabel>
                                        <CFormInput
                                            type="text"
                                            name="coreValueHindiHeading"
                                            value={aboutUsData.coreValueHindiHeading}
                                            onChange={handleChange}
                                        />
                                        {errors.coreValueHindiHeading && <small className="text-danger">{errors.coreValueHindiHeading}</small>}
                                    </CCol>
                                </CRow>
                                {/* Submit and Reset Buttons */}
                                <CRow className="mt-4">
                                    <CCol xs={6} className="text-center">
                                        <CButton type="submit" color="primary">Save Changes</CButton>
                                    </CCol>
                                    <CCol xs={6} className="text-center">
                                        <CButton type="reset" color="secondary">Reset Form</CButton>
                                    </CCol>
                                </CRow>
                            </CForm>
                        </div>
                    </div>
                </div>}
        </>
    )
}

export default AboutUs