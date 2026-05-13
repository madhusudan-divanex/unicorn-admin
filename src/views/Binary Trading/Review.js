import React, { useEffect, useState } from 'react';
import { CForm, CFormInput, CFormLabel, CButton, CCol, CRow, CFormTextarea, CFormSelect } from '@coreui/react';
import { toast } from 'react-toastify';
import { base_url } from '../../baseUrl';
import { CCard, CCardHeader, CCardBody, CTable, CTableBody, CTableHead, CTableRow, CTableHeaderCell, CTableDataCell } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilPencil, cilTrash } from '@coreui/icons';
const Review = () => {
  const [isCreate, setIsCreate] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [reviews, setReviews] = useState([])
  const token = JSON.parse(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    image: null,
    reviewDesc: '',
    imagePreview: null,
    reviewUser: '',
    type: '',
    hindiReviewDesc: '', locationEnglish: '', locationHindi: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const [errors, setErrors] = useState({});

  const validate = () => {
    const err = {};
    if (!formData.reviewUser.trim()) err.reviewUser = 'User name is required';
    if (!formData.reviewDesc.trim()) err.reviewDesc = 'User description is required';
    if (!formData.hindiReviewDesc.trim()) err.hindiReviewDesc = 'User description in hindi is required';
    if (!formData.locationEnglish.trim()) err.locationEnglish = 'Location in english is required';
    if (!formData.locationHindi.trim()) err.locationHindi = 'Location in hindi is required';
    // if (!formData.image) err.image = 'User image is required';

    setErrors(err);
    return Object.keys(err).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      return
    }
    const isOwner = localStorage.getItem('isOwner') === "true";
    const pData = JSON.parse(localStorage.getItem('permissions') || "[]");

    if (!isOwner) {
      if (!pData.includes('frontendData')) {
        toast.error("Permission denied");
        return;
      }
    }
    const data = new FormData();
    data.append('reviewUser', formData.reviewUser);
    data.append('reviewDesc', formData.reviewDesc);
    data.append('locationEnglish', formData.locationEnglish);
    data.append('locationHindi', formData.locationHindi);

    data.append('hindiReviewDesc', formData.hindiReviewDesc);
    data.append('type', formData.type);
    if (formData.image) {
      data.append('image', formData.image);
    }
    if (isEdit) {
      data.append('id', formData._id);
      try {
        const response = await fetch(`${base_url}/update-review`, {
          method: 'PUT',
          headers: {
            'Token': token
          },
          body: data,
        })

        if (!response.status) {
          throw new Error('Failed to submit review')
        }

        const result = await response.json()
        getReviews()
        toast.success('Review updated successfully!')
        setIsCreate(false)
        setIsEdit(false)


        // Optional: reset form
        setFormData({ image: '', reviewDesc: '', reviewUser: '' })
      } catch (error) {

        alert('Error submitting review.')
      }
    }
    else {
      try {
        const response = await fetch(`${base_url}/add-review`, {
          method: 'POST',
          headers: {
            'Token': token
          },
          body: data,
        })

        if (!response.status) {
          throw new Error('Failed to submit review')
        }

        const result = await response.json()
        getReviews()
        toast.success('Review submitted successfully!')
        setIsCreate(false)


        // Optional: reset form
        setFormData({ image: '', reviewDesc: '', reviewUser: '' })
      } catch (error) {

        alert('Error submitting review.')
      }
    }
  }
  const getReviews = async () => {
    try {
      const res = await fetch(`${base_url}/get-reviews`);
      const data = await res.json();
      if (data.success) {
        setReviews(data.reviews);
      } else {
        toast.error(data.message || "Failed to load Review");
      }
    } catch (err) {

      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getReviews();
  }, []);

  const deleteReview = async (id) => {
    try {
      const res = await fetch(`${base_url}/delete-review/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': "application/json",
          'Token': token
        }
      });
      const data = await res.json();
      if (data.success) {
        getReviews()
        toast.success("Review deleted")
      } else {
        toast.error(data.message || "Failed to load Review");
      }
    } catch (err) {

      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="container my-4">
      {!isCreate ? <CCard>
        <CCardHeader className='d-flex justify-content-between'>
          <h5>Reviews</h5>
          <CButton className='btn btn-primary' onClick={() => setIsCreate(true)}>Create Review</CButton>
        </CCardHeader>
        <CCardBody>
          {loading ? (
            <p>Loading...</p>
          ) : reviews.length === 0 ? (
            <p>No Review's found.</p>
          ) : (
            <CTable bordered responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">#</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Type</CTableHeaderCell>
                  {/* <CTableHeaderCell scope="col">Image</CTableHeaderCell> */}
                  <CTableHeaderCell scope="col">User</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Description</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Action</CTableHeaderCell>

                </CTableRow>
              </CTableHead>
              <CTableBody>
                {reviews.map((item, index) => (
                  <CTableRow key={index}>
                    <CTableHeaderCell scope="row">{index + 1}</CTableHeaderCell>
                    <CTableDataCell>{item?.type}</CTableDataCell>
                    {/* <CTableDataCell>
                      {item?.image ? (
                        <img
                          src={`${base_url}/${item.image}`}
                          alt={item.reviewUser}
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '50%' }}
                        />
                      ) : (
                        'No Image'
                      )}
                    </CTableDataCell> */}

                    <CTableDataCell>{item?.reviewUser}</CTableDataCell>
                    <CTableDataCell>
                      {item?.reviewDesc.slice(0, 30) + '...'}
                    </CTableDataCell>
                    <CTableDataCell className='d-flex gap-4'>
                      <CButton className='btn btn-info text-white' color='info' onClick={() => {
                        setIsCreate(true)
                        setIsEdit(true)
                        setFormData({
                          _id: item._id, // ✅ include the ID
                          ...item
                        });
                      }}><CIcon icon={cilInfo} /></CButton>
                      <CButton className='btn btn-danger text-white' color='white' onClick={() => deleteReview(item._id)}><CIcon icon={cilTrash} /></CButton>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard> :
        <div className="card">
          <div className="card-header"><h4>{isEdit ? 'Update' : 'Create'} Review/Testimonial</h4></div>
          <div className="card-body">
            <CForm onSubmit={handleSubmit}>
              <CRow>
                <CCol sm={12}>
                  <CFormLabel>User Name</CFormLabel>
                  <CFormInput
                    type="text"
                    name="reviewUser"
                    value={formData.reviewUser}
                    onChange={handleChange}
                  />
                  {errors.reviewUser && <div className="text-danger">{errors.reviewUser}</div>}
                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Location English</CFormLabel>
                  <CFormInput
                    type="text"
                    name="locationEnglish"
                    value={formData.locationEnglish}
                    onChange={handleChange}
                  />
                  {errors.locationEnglish && <div className="text-danger">{errors.locationEnglish}</div>}
                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Location Hindi</CFormLabel>
                  <CFormInput
                    type="text"
                    name="locationHindi"
                    value={formData.locationHindi}
                    onChange={handleChange}
                  />
                  {errors.locationHindi && <div className="text-danger">{errors.locationHindi}</div>}
                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Description</CFormLabel>
                  <CFormTextarea
                    type="text"
                    name="reviewDesc"
                    rows={5}
                    value={formData.reviewDesc}
                    onChange={handleChange}
                  />
                  {errors.reviewDesc && <div className="text-danger">{errors.reviewDesc}</div>}
                </CCol>
                <CCol sm={12}>
                  <CFormLabel>Description in Hindi</CFormLabel>
                  <CFormTextarea
                    type="text"
                    name="hindiReviewDesc"
                    rows={5}
                    value={formData.hindiReviewDesc}
                    onChange={handleChange}
                  />
                  {errors.hindiReviewDesc && <div className="text-danger">{errors.hindiReviewDesc}</div>}
                </CCol>
                <CCol sm={12} className="mb-3">
                  <CFormLabel>Type</CFormLabel>
                  <CFormSelect
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="user">User</option>
                    <option value="partner">Partner</option>
                    {/* <option value="internship">Internship</option> */}
                  </CFormSelect>
                </CCol>
                {/* <CCol sm={12}>
                  <CFormLabel>User Image</CFormLabel>
                  <CFormInput
                    type="file"
                    name="image"
                    onChange={handleImageChange}
                  />
                  {formData.imagePreview && (
                    <div className="mt-3">
                      <img
                        src={formData.imagePreview}
                        alt="Preview"
                        style={{ maxWidth: '150px', borderRadius: '5px' }}
                      />
                    </div>
                  )}
                  {!formData.imagePreview && formData.image && (
                    <div className="mt-3">
                      <img
                        src={`${base_url}/${formData.image}`}
                        alt="Preview"
                        style={{ maxWidth: '150px', borderRadius: '5px' }}
                      />
                    </div>
                  )}

                  {errors.image && <div className="text-danger">{errors.image}</div>}
                </CCol> */}
                <CCol xs={6} className="text-center my-2">
                  <CButton type="submit" color="secondary" onClick={() => {
                    setFormData({ image: '', reviewDesc: '', reviewUser: '' })
                    setIsCreate(false)
                  }}>Close</CButton>
                </CCol>
                <CCol xs={6} className="text-center my-2">
                  <CButton type="submit" color="primary">Submit</CButton>
                </CCol>
              </CRow>
            </CForm>
          </div>
        </div>
      }</div>
  )
}

export default Review
