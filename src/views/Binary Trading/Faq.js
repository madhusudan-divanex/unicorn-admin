import React, { useEffect, useState } from 'react';
import { CForm, CFormInput, CFormLabel, CButton, CCol, CRow, CFormTextarea } from '@coreui/react';
import { toast } from 'react-toastify';
import { base_url } from '../../baseUrl';
import { CCard, CCardHeader, CCardBody, CTable, CTableBody, CTableHead, CTableRow, CTableHeaderCell, CTableDataCell } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilPencil, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';

const Faq = () => {
  const [isCreate, setIsCreate] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [faqs, setFaqs] = useState([])
  const token = JSON.parse(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false)
  const [faqData, setFaqData] = useState({
    type: '',
    hindiType: '',
    image: null,
    previewImg: null,
    content: [{ question: '', answer: '', hindiQuestion: '', hindiAnswer: '' }],
  });
  const getFaqs = async () => {
    try {
      const res = await fetch(`${base_url}/get-faq`);
      const data = await res.json();
      if (data.success) {
        setFaqs(data.allFaq);
      } else {
        toast.error(data.message || "Failed to load FAQs");
      }
    } catch (err) {
      
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getFaqs();
  }, []);
  const [errors, setErrors] = useState({});

  // Handle changes for the main 'type' field
  const handleChange = (e) => {
    setFaqData({ ...faqData, [e.target.name]: e.target.value });
  };

  // Handle nested content array changes
  const handleContentChange = (index, field, value) => {
    const updated = [...faqData.content];
    updated[index][field] = value;
    setFaqData({ ...faqData, content: updated });
  };

  // Add a new question/answer pair
  const handleAddContent = () => {
    setFaqData({ ...faqData, content: [...faqData.content, { question: '', answer: '' }] });
  };

  // Remove a content entry
  const handleRemoveContent = (index) => {
    const updated = [...faqData.content];
    updated.splice(index, 1);
    setFaqData({ ...faqData, content: updated });
  };

  // Basic validation
  const validate = () => {
    const err = {};
    if (!faqData.type.trim()) err.type = 'Type is required';

    faqData.content.forEach((item, index) => {
      if (!item.question.trim()) err[`question_${index}`] = 'Question is required';
      if (!item.answer.trim()) err[`answer_${index}`] = 'Answer is required';
    });

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fill all required fields');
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

    const url = isEdit ? `${base_url}/update-faq` : `${base_url}/add-faq`;
    const method = isEdit ? 'PUT' : 'POST';

    const data = new FormData();
    data.append('type', faqData.type);
    data.append('hindiType', faqData.hindiType)
    data.append('content', JSON.stringify(faqData.content)); // must stringify if it's an object/array

    if (faqData.image) {
      data.append('image', faqData.image);
    }

    if (isEdit) {
      data.append('faqId', faqData._id); // Include faqId for editing
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          Token: token, // ✅ do NOT set Content-Type manually when using FormData
        },
        body: data,
      });

      const result = await res.json();

      if (result.success) {
        toast.success(`FAQ ${isEdit ? 'updated' : 'saved'} successfully`);
        setFaqData({ type: '', content: [{ question: '', answer: '' }] });
        setErrors({});
        setIsEdit(false);
        setIsCreate(false);
        getFaqs(); // Refresh FAQ list
      } else {
        toast.error(result.message || 'Error saving FAQ');
      }
    } catch (error) {
      
      toast.error('Error submitting form');
    }finally{
      setLoading(false)
    }
  };

  const deleteFaq = async (id) => {
    try {
      const res = await fetch(`${base_url}/delete-faq/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': "application/json",
          'Token': token
        }
      });
      const data = await res.json();
      if (data.success) {
        getFaqs()
        toast.success("Faq deleted")
      } else {
        toast.error(data.message || "Failed to load FAQs");
      }
    } catch (err) {
      
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    {loading?<Loader/>
    :<div className="container my-4">
      {!isCreate ? <CCard>
        <CCardHeader className='d-flex justify-content-between'>
          <h5>FAQs</h5>
          <CButton className='btn btn-primary' onClick={() => setIsCreate(true)}>Create Faq</CButton>
        </CCardHeader>
        <CCardBody>
          {loading ? (
            <p>Loading...</p>
          ) : faqs.length === 0 ? (
            <p>No FAQs found.</p>
          ) : (
            <CTable bordered responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">#</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Type</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Questions & Answers</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Action</CTableHeaderCell>

                </CTableRow>
              </CTableHead>
              <CTableBody>
                {faqs.map((faq, index) => (
                  <CTableRow key={faq._id}>
                    <CTableHeaderCell scope="row">{index + 1}</CTableHeaderCell>
                    <CTableDataCell>{faq.type}</CTableDataCell>
                    <CTableDataCell>
                      <ul>
                        {faq.content.map((item, idx) => (
                          <li key={idx}>
                            <strong>Q:</strong> {item.question}<br />
                            <strong>A:</strong> {item.answer}
                          </li>
                        ))}
                      </ul>
                    </CTableDataCell>
                    <CTableDataCell className='d-flex gap-4'>
                      <CButton className='btn text-white' color='info' onClick={() => {
                        setIsCreate(true)
                        setIsEdit(true)
                        setFaqData({
                          _id: faq._id,
                          type: faq.type,
                          hindiType: faq.hindiType,
                          content: faq.content,
                          image: faq.image
                        });
                      }}><CIcon icon={cilInfo} /></CButton>
                      <CButton className='btn btn-danger text-white' color='danger' onClick={() => deleteFaq(faq._id)}><CIcon icon={cilTrash} /></CButton>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>
        : <div className="card">
          <div className="card-header"><h4>{isEdit ? 'Update' : 'Create'} FAQ</h4></div>
          <div className="card-body">
            <CForm onSubmit={handleSubmit}>
              <CRow>
                <CCol sm={12}>
                  <CFormLabel>Image</CFormLabel>
                  <CFormInput
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const previewUrl = URL.createObjectURL(file);
                        setFaqData({
                          ...faqData,
                          image: file,
                          previewImg: previewUrl,
                        });
                      }
                    }}
                  />
                  {errors.type && <div className="text-danger">{errors.type}</div>}
                  {faqData.previewImg && (
                    <CCol sm={12} className="mt-2">
                      <img src={faqData.previewImg} alt="Preview" style={{ maxWidth: '200px' }} />
                    </CCol>
                  )}
                  {!faqData.previewImg && faqData?.image && (
                    <CCol sm={12} className="mt-2">
                      <img src={`${base_url}/${faqData.image}`} alt="Preview" style={{ maxWidth: '200px' }} />
                    </CCol>
                  )}

                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Type</CFormLabel>
                  <CFormInput
                    type="text"
                    name="type"
                    value={faqData.type}
                    onChange={handleChange}
                  />
                  {errors.type && <div className="text-danger">{errors.type}</div>}
                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Hindi Type</CFormLabel>
                  <CFormInput
                    type="text"
                    name="hindiType"
                    value={faqData.hindiType}
                    onChange={handleChange}
                  />
                  {errors.hindiType && <div className="text-danger">{errors.hindiType}</div>}
                </CCol>

                {faqData.content.map((item, index) => (
                  <React.Fragment key={index}>
                    <CCol sm={12}>
                      <CFormLabel>Question #{index + 1}</CFormLabel>
                      <CFormInput
                        type="text"
                        value={item.question}
                        onChange={(e) => handleContentChange(index, 'question', e.target.value)}
                      />
                      {errors[`question_${index}`] && (
                        <div className="text-danger">{errors[`question_${index}`]}</div>
                      )}
                    </CCol>
                    <CCol sm={12}>
                      <CFormLabel>Answer #{index + 1}</CFormLabel>
                      <CFormTextarea
                        rows={5}
                        value={item.answer}
                        onChange={(e) => handleContentChange(index, 'answer', e.target.value)}
                      />
                      {errors[`answer_${index}`] && (
                        <div className="text-danger">{errors[`answer_${index}`]}</div>
                      )}
                    </CCol>
                    <CCol sm={12}>
                      <CFormLabel>Hindi Question #{index + 1}</CFormLabel>
                      <CFormInput
                        type="text"
                        value={item.hindiQuestion}
                        onChange={(e) => handleContentChange(index, 'hindiQuestion', e.target.value)}
                      />
                      {errors[`hindiQuestion_${index}`] && (
                        <div className="text-danger">{errors[`hindiQuestion_${index}`]}</div>
                      )}
                    </CCol>
                    <CCol sm={12}>
                      <CFormLabel>Hindi Answer #{index + 1}</CFormLabel>
                      <CFormTextarea
                        rows={5}
                        value={item.hindiAnswer}
                        onChange={(e) => handleContentChange(index, 'hindiAnswer', e.target.value)}
                      />
                      {errors[`hindiAnswer_${index}`] && (
                        <div className="text-danger">{errors[`hindiAnswer_${index}`]}</div>
                      )}
                    </CCol>
                    {index > 0 && (
                      <CCol xs={12} className="mb-3">
                        <CButton
                          color="danger"
                          size="sm"
                          onClick={() => handleRemoveContent(index)}
                        >
                          Remove
                        </CButton>
                      </CCol>
                    )}
                  </React.Fragment>
                ))}

                <CCol xs={12}>
                  <CButton
                    color="success"
                    className="my-3"
                    onClick={handleAddContent}
                  >
                    Add More
                  </CButton>
                </CCol>
                <CCol xs={6} className="text-center">
                  <CButton type="submit" color="secondary" onClick={() => setIsCreate(false)}>Close</CButton>
                </CCol>
                <CCol xs={6} className="text-center">
                  <CButton type="submit" color="primary">Submit</CButton>
                </CCol>
              </CRow>
            </CForm>
          </div>
        </div>}
    </div>}
    </>
  );
};

export default Faq;
