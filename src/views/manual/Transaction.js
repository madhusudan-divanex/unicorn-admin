import React, { useEffect, useRef, useState } from 'react'
// import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { getSecureApiData, postApiData } from '../../services/api'
import { CSVLink } from 'react-csv'
import '../../assets/style/style.css'
import { cilOptions } from '@coreui/icons'
import {
  CButton,
  CCol,
  CForm,
  CFormCheck,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CRow,
  CWidgetStatsC,
} from '@coreui/react'
import Invoice from './Invoice'

function Transaction() {
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
  const token = JSON.parse(localStorage.getItem('token'))
  const [isEdit, setIsEdit] = useState()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const csvLinkRef = useRef()
  const [depositInvoice, setDepositInvoice] = useState(false)
  const [csvData, setCsvData] = useState([])
  const [allTransaction, setAllTransaction] = useState([])
  const [filterTransaction, setFilterTransaction] = useState([])
  const [dpLoading, setDpLoading] = useState(false)
  const [dpStatus, setDpStatus] = useState('')
  const [searchFilter, setSearchFilter] = useState({
    transactionId: undefined,
    date: null,
    status: '',
  })
  const [withdrawData, setWithdrawData] = useState()
  const [depositData, setDepositeData] = useState()
  const [isView, setIsView] = useState(false)
  const [isDeposit, setIsDeposit] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const limit = 10
  async function getAllTransaction(page = 1) {
    let query = `get-transaction?page=${page}&limit=${limit}`
    if (searchFilter.transactionId) {
      query += `&transactionId=${encodeURIComponent(searchFilter.transactionId)}`
    }
    if (searchFilter.date) {
      query += `&date=${searchFilter.date}`
    }
    if (searchFilter.status && searchFilter.status !== 'all') {
      query += `&type=${searchFilter.status}`
    }
    try {
      setLoading(true)
      const result = await getSecureApiData(query)
      if (result.success) {
        setAllTransaction(result.userTransaction)
        setFilterTransaction(result.userTransaction)
        setCurrentPage(page)
        setTotalPages(result.totalPages)
      } else {
        toast.error(result.message)
      }
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    getAllTransaction()
  }, [])

  const handlePrevPage = () => {
    if (currentPage > 1) {
      getAllTransaction(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      getAllTransaction(currentPage + 1)
    }
  }

  async function handleView(item) {
    if (item.type == 'deposit') {
      setDepositeData(item)
      setDpStatus(item.status)
      setIsDeposit(true)
    } else {
      setWithdrawData(item)
      setIsDeposit(false)
    }
    setIsView(true)
  }
  // useEffect(() => {
  //     if (!allTransaction) return;
  //     const filtered = allTransaction.filter((tx) => {
  //         const matchesDate = searchFilter.date
  //             ? new Date(tx.createdAt).toISOString().split('T')[0] === searchFilter.date
  //             : true;
  //         const matchesName = searchFilter.status
  //             ? tx?.type === searchFilter.status
  //             : true;
  //         const matchesStatus = searchFilter.nickName
  //             ? tx?.userId?.nickName?.toLowerCase().includes(searchFilter.nickName.toLowerCase())
  //             : true;

  //         return matchesDate && matchesStatus && matchesName;
  //     });
  //     setFilterTransaction(filtered);
  // }, [searchFilter, allTransaction]);

  const exportAllTransactions = async () => {
    const query = `get-transaction?limit=100000` // or add filters as needed
    const result = await getSecureApiData(query)

    if (result.success) {
      const fullExportData = result.userTransaction.map((tx, key) => ({
        id: key + 1,
        username: tx?.userId?.nickName || '',
        amount: tx?.amount || '',
        method: tx?.method || '',
        type: tx?.type || '',
        status: tx?.status || '',
        createdAt: new Date(tx?.createdAt).toLocaleString() || '',
      }))

      setCsvData(fullExportData) // <- set it to a state
      setTimeout(() => {
        csvLinkRef.current.link.click() // simulate click
      }, 500)
    } else {
      toast.error('Failed to fetch all transactions.')
    }
  }
  async function depositInvoiceClose() {
    setDepositInvoice(false)
  }
  const depositSubmit = async (e) => {
    e.preventDefault()
    const data = {
      userId: depositData?.userId?._id,
      depositId: depositData?._id,
      amountToDeposit: depositData?.amountToDeposit,
      status: dpStatus,
    }
    try {
      setDpLoading(true)
      const res = await postApiData('deposit-amount-action', data)
      if (res.success) {
        toast.success(res.message)
        getAllTransaction()
        setDepositeData(null)
        setIsView(false)
        setIsDeposit(false)
      } else {
        toast.error(res.message)
      }
    } catch (error) {
      toast.error('An error occurred while submitting the deposit request.')
    } finally {
      setDpLoading(false)
    }
  }

  // Download Image
  const handleDownload = () => {
    const imageUrl = `${base_url}/${depositData?.screenShot}`

    if (!depositData?.screenShot) {
      alert('No screenshot available')
      return
    }

    window.open(imageUrl, '_blank')
  }

  return (
    <>
      {loading ? (
        <Loader />
      ) : depositInvoice ? (
        <Invoice deposit={depositData} depositInvoiceClose={depositInvoiceClose} />
      ) : isView ? (
        <div className="container-fluid">
          {isDeposit ? (
            <CRow>
              <CCol lg={9}>
                <div className="card mb-5 user-info">
                  <div className="card-body">
                    <div className="d-flex justify-content-between">
                      <h5>Deposit Detail </h5>
                    </div>
                    <form onSubmit={depositSubmit}>
                      <CRow className="mb-3">
                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Name
                          </CFormLabel>
                          <CFormInput type="text" value={depositData?.name} readOnly />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Amount
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            style={{ color: '#00c853', fontWeight: 700 }}
                            value={depositData?.amount}
                            readOnly
                          />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Transaction Id
                          </CFormLabel>
                          <CFormInput type="text" value={depositData?.transactionId} readOnly />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Currency
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            className="text-uppercase"
                            value={depositData?.currency}
                            readOnly
                          />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Create on{' '}
                          </CFormLabel>
                          <CFormInput
                            type="date"
                            value={
                              depositData?.createdAt
                                ? new Date(depositData?.createdAt).toISOString().split('T')[0]
                                : ''
                            }
                            readOnly
                          />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            Payment Date And Time
                          </CFormLabel>
                          <CFormInput
                            type="datetime-local"
                            value={
                              depositData?.paymentTime
                                ? new Date(depositData.paymentTime).toISOString().slice(0, 16)
                                : ''
                            }
                            readOnly
                          />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Payment Method
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            className="text-uppercase"
                            value={depositData?.method}
                            readOnly
                          />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            Notes{' '}
                          </CFormLabel>
                          <CFormTextarea type="text" value={depositData?.notes} readOnly />
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Status
                          </CFormLabel>
                          {/* <select
                            readOnly={depositData?.status !== 'pending'}
                            className="form-control"
                            value={depositData?.dpStatus}
                            onChange={(e) => setDpStatus(e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="complete">Complete</option>
                            <option value="cancel">Cancel</option>
                          </select> */}
                          <select
                            readOnly={depositData?.status !== 'pending'}
                            className={`form-control status-select ${
                              depositData?.dpStatus === 'pending'
                                ? 'status-pending'
                                : depositData?.dpStatus === 'complete'
                                  ? 'status-complete'
                                  : 'status-cancel'
                            }`}
                            value={depositData?.dpStatus}
                            onChange={(e) => setDpStatus(e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="complete">Complete</option>
                            <option value="cancel">Cancel</option>
                          </select>
                        </CCol>

                        <CCol sm={6} className="mb-3">
                          <CFormLabel htmlFor="title" className="form-label">
                            {' '}
                            Amount to Deposit
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            value={depositData?.amountToDeposit}
                            readOnly={depositData?.status !== 'pending'}
                            onChange={(e) =>
                              setDepositeData({ ...depositData, amountToDeposit: e.target.value })
                            }
                          />
                        </CCol>

                        <h4>Payment Informaition</h4>
                        <CRow>
                          <CCol lg={9}>
                            <CCol sm={12} className="mb-3">
                              <CFormLabel htmlFor="title" className="form-label">
                                {' '}
                                Name
                              </CFormLabel>
                              <CFormInput
                                type="text"
                                value={depositData?.paymentInfoId?.name}
                                readOnly
                              />
                            </CCol>

                            <CCol sm={12} className="mb-3">
                              <CFormLabel htmlFor="title" className="form-label">
                                {' '}
                                QR Type
                              </CFormLabel>
                              <CFormInput
                                type="text"
                                value={depositData?.paymentInfoId?.qrType}
                                readOnly
                              />
                            </CCol>
                          </CCol>
                          <CCol sm={3} className=" align-content-center  mb-3">
                            <CFormLabel htmlFor="title" className="form-label me-3">
                              {' '}
                              Qr
                            </CFormLabel>
                            <img
                              src={`${base_url}/${depositData?.paymentInfoId?.qr}`}
                              alt="QR Code"
                            />
                          </CCol>
                        </CRow>
                      </CRow>

                      <div className="d-flex justify-content-between">
                        <CButton
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setIsView(false)}
                        >
                          {' '}
                          Close{' '}
                        </CButton>
                        <div className="d-flex gap-3">
                          {depositData?.status === 'pending' && (
                            <CButton
                              type="submit"
                              disabled={dpLoading}
                              className="btn btn-success text-white"
                            >
                              {dpLoading ? 'Updating...' : 'Update'}
                            </CButton>
                          )}

                          {depositData?.status === 'complete' && (
                            <CButton
                              type="button"
                              className="btn btn-success text-white"
                              onClick={() => setDepositInvoice(true)}
                            >
                              {' '}
                              View Invoice{' '}
                            </CButton>
                          )}
                          {/* <CButton
                            type="button"
                            className="btn btn-primary"
                            onClick={() => navigate(`/user-info/${depositData?.userId?._id}`)}
                          >
                            View User
                          </CButton> */}
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </CCol>

              <CCol lg={3}>
                <div className="card mb-5 user-info">
                  <div className="card-body">
                    <h4>Payment Screenshot</h4>

                    <CCol sm={12} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        ScreenShot
                      </CFormLabel>
                      <img
                        src={`${base_url}/${depositData?.screenShot}`}
                        class="img-fluid rounded-top"
                        width={300}
                        height={300}
                        alt=""
                      />
                    </CCol>

                    <CCol sm={12}>
                      <div>
                        <h5>Quick Actions</h5>
                        <button
                          className="btn btn btn-outline-primary  mb-2 w-100"
                          onClick={handleDownload}
                        >
                          Download Screenshot
                        </button>
                        <button
                          className="btn btn btn-outline-primary mb-2 w-100"
                          onClick={() => navigate(`/user-info/${depositData?.userId?._id}`)}
                        >
                          View User Profile
                        </button>
                        <button
                          className="btn btn-outline-primary w-100"
                          onClick={() => {
                            if (depositData?.transactionId) {
                              navigator.clipboard.writeText(depositData.transactionId)
                              toast.success('Transaction ID copied!')
                            }
                          }}
                        >
                          Copy Transaction ID
                        </button>
                      </div>
                    </CCol>
                  </div>
                </div>
              </CCol>
            </CRow>
          ) : (
            <div className="card mb-5 user-info">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <h5>Withdraw Detail </h5>
                </div>
                <form>
                  <CRow className="mb-3">
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Account Holder Name
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.holderName} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Account Number
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.accountNumber} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Amount
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.amount} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Currency
                      </CFormLabel>
                      <CFormInput
                        type="text"
                        className="text-uppercase"
                        value={withdrawData?.currency}
                        readOnly
                      />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        Net Amount
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.netAmount} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        IFSC
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.ifscCode} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Method
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.method} readOnly />
                    </CCol>
                    <CCol sm={6} className="mb-3">
                      <CFormLabel htmlFor="title" className="form-label">
                        {' '}
                        Status
                      </CFormLabel>
                      <CFormInput type="text" value={withdrawData?.status} readOnly />
                    </CCol>
                  </CRow>
                  <div className="d-flex justify-content-between">
                    <CButton
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setIsView(false)}
                    >
                      {' '}
                      Close{' '}
                    </CButton>
                    <CButton
                      type="button"
                      className="btn btn-primary"
                      onClick={() => navigate(`/user-info/${withdrawData?.userId?._id}`)}
                    >
                      View User
                    </CButton>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="container-fluid mt-4">
          <div className="card my-4">
            <div className="card-body d-flex flex-wrap gap-3 justify-content-between">
              <div className="d-flex  align-items-center">
                <h5 className="me-2"> Search-:</h5>
                <input
                  type="text"
                  placeholder="Enter id"
                  className="form-control"
                  value={searchFilter.transactionId}
                  onChange={(e) =>
                    setSearchFilter({ ...searchFilter, transactionId: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      getAllTransaction()
                    }
                  }}
                />
              </div>
              <div className="d-flex align-items-center">
                <h5 className="me-2"> Date-:</h5>
                <input
                  type="date"
                  placeholder=""
                  className="form-control"
                  value={searchFilter.date}
                  onChange={(e) => setSearchFilter({ ...searchFilter, date: e.target.value })}
                />
              </div>
              <div className="d-flex align-items-center">
                <h5 className="me-2"> Type-:</h5>
                <select
                  className="form-select"
                  value={searchFilter.status}
                  onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="deposit">Deposit</option>
                  <option value="withdraw">Withdraw</option>
                </select>
              </div>
              <div className="d-flex align-items-center">
                <CSVLink
                  data={csvData}
                  filename={'transactions.csv'}
                  className="d-none"
                  ref={csvLinkRef}
                />
                <button
                  type="button"
                  onClick={exportAllTransactions}
                  className="btn btn-success text-white"
                >
                  Export to CSV
                </button>
              </div>
            </div>
          </div>
          <div className="card my-4">
            <div className="card-header d-flex justify-content-between">
              <h4 className="card-title">Total Transaction</h4>
              <button className="btn btn-primary" type="button">
                {allTransaction.length}
              </button>
            </div>
            <div className="card-body">
              <div className="table table-responsive">
                <table className="table table-bordered ">
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Nick Name</th>
                      <th scope="col">Amount </th>
                      <th scope="col">Type</th>
                      <th scope="col">Date</th>
                      <th scope="col">Status</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filterTransaction.length > 0 ? (
                      filterTransaction.map((item, key) => (
                        <tr key={key}>
                          <td scope="row">{(currentPage - 1) * limit + key + 1}</td>
                          <td className="">{item?.userId?.nickName}</td>
                          {/* <td className="text-uppercase">
                            {item?.currency == 'inr' ? '₹' : '$'} {item?.amount}
                          </td> */}

                          <td>
                            <span
                              className={`txn-amount-tag text-uppercase ${
                                item?.type === 'deposit'
                                  ? 'txn-deposit'
                                  : item?.type === 'withdraw'
                                    ? 'txn-withdraw'
                                    : item?.status === 'approved'
                                      ? 'txn-approved'
                                      : ''
                              }`}
                            >
                              {item?.currency === 'inr' ? '₹' : '$'} {item?.amount}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`custom-badge text-uppercase ${
                                item?.type === 'deposit' ? 'deposit' : 'withdraw'
                              }`}
                            >
                              {item?.type}
                            </span>
                          </td>
                          <td>{new Date(item?.createdAt)?.toLocaleString()}</td>
                          <td>
                            <span
                              className={`status-badge text-uppercase ${
                                item?.status === 'completed'
                                  ? 'completed'
                                  : item?.status === 'pending'
                                    ? 'pending'
                                    : 'approved'
                              }`}
                            >
                              {item?.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleView(item)}
                              className="btn btn-info btn-sm text-white mx-1"
                            >
                              <CIcon icon={cilOptions} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6">No Transaction found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="d-flex justify-content-between">
                <button
                  className="btn btn-outline-secondary"
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span className="text-white">
                  {' '}
                  Page {currentPage} of {totalPages}{' '}
                </span>
                <button
                  className="btn btn-outline-primary"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Transaction
