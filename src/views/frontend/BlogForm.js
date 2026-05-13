import React, { use, useEffect, useState } from 'react';
import {
    CRow, CCol, CFormLabel, CFormInput, CFormSelect, CButton
} from '@coreui/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getApiData, getSecureApiData, postApiData, updateApiData } from '../../services/api';
import { toast } from 'react-toastify';
import CreatableSelect from "react-select/creatable";
import { base_url } from '../../baseUrl';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
const BlogForm = () => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        heading: '',
        hindiHeading: '',
        subHeading: '',
        hindiSubHeading: '',
        content: '',
        hindiContent: '',
        image: null,
        category: ''
    });

    const [errors, setErrors] = useState({});
    const [blogCat, setBlogCat] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        if (type === 'file') {
            const file = files[0];
            setFormData(prev => ({ ...prev, [name]: file }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

    };

    const getBlogCategory = async () => {
        const result = await getSecureApiData('blog/category');
        if (result.success) {
            setBlogCat(result.category);
        }
    };
    useEffect(() => {
        getBlogCategory();
    }, [])

    async function getBlogData() {
        if (searchParams.get('id')) {
            const data = await getApiData(`blog/${searchParams.get('id')}`)
            if (data.success) {

                setFormData({ ...data.blog, blogId: searchParams.get('id') })
            }
        }
    }
    useEffect(() => {
        if (searchParams.get('id')) {
            getBlogData()
        }
    }, [searchParams])

    const validate = () => {
        const errs = {};
        if (!formData.heading) errs.heading = "Heading is required";
        if (!formData.content) errs.content = "Content is required";
        if (!formData.hindiHeading) errs.hindiHeading = "Hindi Heading is required";
        if (!formData.hindiContent) errs.hindiContent = "Hindi Content is required";
        if (!formData.category) errs.category = "Category is required";
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length !== 0) return;
        const data = new FormData();
        for (const key in formData) {
            data.append(key, formData[key]);
        }
        if (searchParams.get('id')) {
            try {
                const result = await updateApiData(`blog/update/${searchParams.get('id')}`, data);
                if (result.success) {
                    toast.success('Blog updated')
                    navigate('/blog-list')
                } else {
                    toast.error(result.message);
                }
            } catch (error) {

                toast.error(error)
            }
        }
        else {

            try {
                const result = await postApiData(`blog/add`, data);
                if (result.success) {
                    toast.success('Blog created')
                    navigate('/blog-list')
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
                        <h4 className="mb-4">{searchParams.get('id') ? 'Update Blog' : 'Add Blog'}</h4>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <CRow>
                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Heading <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="heading" value={formData.heading} onChange={handleChange} />
                                {errors.heading && <small className="text-danger">{errors.heading}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Hindi Heading <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="hindiHeading" value={formData?.hindiHeading} onChange={handleChange} />
                                {errors.hindiHeading && <small className="text-danger">{errors.hindiHeading}</small>}
                            </CCol>
                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Sub Heading <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="subHeading" value={formData.subHeading} onChange={handleChange} />
                                {errors.subHeading && <small className="text-danger">{errors.subHeading}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Hindi Sub Heading <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="hindiSubHeading" value={formData?.hindiSubHeading} onChange={handleChange} />
                                {errors.hindiSubHeading && <small className="text-danger">{errors.hindiSubHeading}</small>}
                            </CCol>
                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Content <small className="text-danger">*</small></CFormLabel>
                                <CKEditor
                                    editor={ClassicEditor}
                                    data={formData.content}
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
                                        setFormData(prev => ({ ...prev, content: data }));
                                    }}
                                />
                                {errors.content && <small className="text-danger">{errors.content}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Hindi Description <small className="text-danger">*</small></CFormLabel>
                                <CKEditor
                                    editor={ClassicEditor}
                                    data={formData.hindiContent}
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
                                        setFormData(prev => ({ ...prev, hindiContent: data }));
                                    }}
                                />
                                {errors.hindiContent && <small className="text-danger">{errors.hindiContent}</small>}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>
                                    Category <small className="text-danger">*</small>
                                </CFormLabel>

                                <CreatableSelect
                                    options={blogCat?.map((item) => ({
                                        value: item,
                                        label: item
                                    }))}

                                    value={
                                        formData.category
                                            ? { value: formData.category, label: formData.category }
                                            : null
                                    }

                                    onChange={(selectedOption) => {
                                        setFormData((prev) => ({
                                            ...prev,
                                            category: selectedOption ? selectedOption.value : ""
                                        }));
                                    }}

                                    placeholder="Select or create category"
                                    isClearable
                                />

                                {errors.category && (
                                    <small className="text-danger">
                                        {errors.category}
                                    </small>
                                )}
                            </CCol>

                            <CCol sm={6} className="mb-3">
                                <CFormLabel>Blog Image <small className="text-danger">*</small></CFormLabel>
                                <CFormInput name="image" accept="image/*" type="file" onChange={handleChange} />
                                {errors.image && <small className="text-danger">{errors.image}</small>}
                                <br />
                                {formData.image && <img width={500} height={500} src={typeof formData.image === 'string' ? `${base_url}/${formData.image}` : URL.createObjectURL(formData.image)} alt="preview" className="img-fluid" />}
                            </CCol>



                        </CRow>

                        <div className="d-flex justify-content-between gap-2">
                            <CButton type="reset" color="secondary" variant="outline" onClick={() => navigate('/blog-list')}>
                                Back
                            </CButton>
                            <CButton type="submit" color="primary" disabled={submitting}>
                                {submitting ? 'Submitting...' : searchParams.get('id') ? 'Update Blog' : 'Create Blog'}
                            </CButton>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BlogForm;
