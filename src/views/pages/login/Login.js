import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CAlert,
  CCardHeader
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cibGoogle, cibLinkedin, cibGithub } from '@coreui/icons'
import api from '../../../services/api'
import "react-toastify/dist/ReactToastify.css";
import {  Toaster } from "sonner";
import { base_url } from '../../../baseUrl'
import Loader from '../../../layout/loader'
import { toast } from 'react-toastify'
const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true)
    try {


      const res = await fetch(`${base_url}/admin-login`, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({

          email,
          password
        })
      })
      const result = await res.json();
      if (result.success) {
        localStorage.setItem('token', JSON.stringify(result.token))
        if(result.isOwner){
           localStorage.setItem('isOwner',true)
        }else{
           localStorage.setItem('permissions',JSON.stringify(result?.permissions))
        }
        // navigate('/dashboard')
        // Assuming result.token is the token you want to send
        navigate('/dashboard');

      }
      else {
        toast.error("Invalid email or password");
      }
    }
    catch (err) {
      toast.error(err.response?.data?.error || "An error occurred");
    } finally {
      setLoading(false)
    }

  };


  return (
    <>
    {loading? <Loader />:<div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <Toaster />
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={4}>
            <CCardGroup>
              <CCard >
                <CCardHeader>
                  <h4 className='mb-0'>Login</h4>
                </CCardHeader>
                <CCardBody>
                  <CForm onSubmit={handleSubmit}>
                    {/* <h1 className='text-center'>Login</h1> */}
                    <p className="text-body-secondary">Sign In to your account</p>

                    {error && <CAlert color="danger">{error}</CAlert>}

                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        placeholder="Email"
                        autoComplete="email"
                        value={email}
                        required
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </CInputGroup>

                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder="Password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </CInputGroup>

                    <CRow>
                      <CCol xs={12} className='text-center'>
                        <CButton
                          color="primary"

                          className="px-4"
                          type="submit"
                          disabled={loading}
                        >
                          {loading ? 'Loading...' : 'Login'}
                        </CButton>
                      </CCol>
                      {/* <CCol xs={6} className="text-right">
                        <CButton color="link" className="px-0">
                          Forgot password?
                        </CButton>
                      </CCol> */}
                    </CRow>

                    {/* <div className="text-center mt-4">
                      <p className="text-body-secondary">Or continue with</p>
                      <div className="d-flex gap-2 justify-content-center">
                        <CButton 
                          color="danger" 
                          onClick={() => handleOAuth('google')}
                        >
                          <CIcon icon={cibGoogle} className="me-2" />
                          Google
                        </CButton>
                        <CButton 
                          color="primary" 
                          onClick={() => handleOAuth('linkedin')}
                        >
                          <CIcon icon={cibLinkedin} className="me-2" />
                          LinkedIn
                        </CButton>
                        <CButton 
                          color="dark" 
                          onClick={() => handleOAuth('github')}
                        >
                          <CIcon icon={cibGithub} className="me-2" />
                          GitHub
                        </CButton>
                      </div>
                    </div> */}
                  </CForm>
                </CCardBody>
              </CCard>

              {/* <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
                <CCardBody className="text-center">
                  <div>
                    <h2>Sign up</h2>
                    <p>
                      Create a new account to access all features of our platform.
                    </p>
                    <Link to="/register">
                      <CButton color="light" className="mt-3" active tabIndex={-1}>
                        Register Now!
                      </CButton>
                    </Link>
                  </div>
                </CCardBody>
              </CCard> */}
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>}
    </>
  )
}

export default Login