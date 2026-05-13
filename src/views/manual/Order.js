import React, { useEffect, useRef, useState } from 'react'
// import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cibCodio, cilAvTimer, cilCompress, cilInfo, cilList, cilMedicalCross, cilPencil, cilThumbDown, cilThumbUp, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { getApiData, getSecureApiData } from '../../services/api'
import { CSVLink } from 'react-csv'
import { CButton, CCard, CCardBody, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'
import { DocsExample } from '../../components'

function Order() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit, setIsEdit] = useState();
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const [allOrder, setAllOrder] = useState([])
    const [filterOrder, setFilterOrder] = useState([])
    const [searchFilter, setSearchFilter] = useState({ tradePair: '', date: null, status: '' })
    const [OrderData, setOrderData] = useState()
    const [isView, setIsView] = useState(false)
    const [isDeposit, setIsDeposit] = useState(false)
    const [totalOrder, setTotalOrder] = useState(0);
    const [pendingOrder, setPendingOrder] = useState(0)
    const [activeOrder, setActiveOrder] = useState(0)
    const [closedOrder, setCloseOrder] = useState(0)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;


    async function getAllOrder(page = 1) {
        const { tradePair, status, date } = searchFilter;

        let query = `get-all-order?page=${page}&limit=${limit}`;
        if (tradePair) query += `&tradePair=${encodeURIComponent(tradePair)}`;
        if (status) query += `&status=${status}`;
        if (date) query += `&date=${new Date(date).toISOString()}`; // Ensure ISO format

        const result = await getSecureApiData(query);
        if (result.success) {
            setAllOrder(result.allOrder);
            setTotalOrder(result.totalOrders)
            setFilterOrder(result.allOrder);
            setActiveOrder(result.activeOrder)
            setCloseOrder(result.closedOrder)
            setCurrentPage(page);
            setTotalPages(result.totalPages);
        } else {
            if (result.message == 'Session Timeout') {
                localStorage.clear()
                navigate('/')
            }
            toast.error(result.message);
        }
    }

    useEffect(() => {
        getAllOrder();
    }, []);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllOrder(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllOrder(currentPage + 1);
        }
    };

    async function handleView(item) {

        setOrderData(item)
        setIsView(true)
    }
    useEffect(() => {
        if (!allOrder) return;
        setTimeout(() => {
            getAllOrder()
        }, 500)

    }, [searchFilter]);
    const csvLinkRef = useRef();
    const [csvData, setCsvData] = useState([]);

    const handleExport = async () => {
        try {
            const result = await getSecureApiData('get-all-order');
            if (result.success) {
                // Flatten nested objects like closingData here
                const transformedData = result.allOrder.map((trade, index) => ({
                    id: index + 1,
                    userId: trade.userId?._id || '',
                    nickName:trade.userId?.nickName || '',
                    email:trade.userId?.email || '',
                    currency: trade.currency || '',
                    walletUse: trade.walletUse || '',
                    amount: trade.amount || '',
                    type: trade.type || '',
                    openPrice: trade.openPrice || '',
                    time: trade.time || '',
                    tradePair: trade.tradePair || '',
                    tradeTime: trade.tradeTime || '',
                    high: trade.high || '',
                    low: trade.low || '',
                    close: trade.close || '',
                    // Flatten closingData object properties
                    closingData_time: trade.closingData?.time || '',
                    closingData_symbol: trade.closingData?.symbol || '',
                    closingData_open: trade.closingData?.open || '',
                    closingData_high: trade.closingData?.high || '',
                    closingData_low: trade.closingData?.low || '',
                    closingData_close: trade.closingData?.close || '',
                    ipAddress: trade.ipAddress || '',
                    endTime: trade.endTime?.$date || '',
                    status: trade.status || '',
                    createdAt: trade.createdAt?.toLocaleString() || '',
                    updatedAt: trade.updatedAt?.toLocaleString() || '',
                    profit: trade.profit || '',
                    closingDate: trade.closingDate?.$date || ''
                }));
    
                setCsvData(transformedData);
    
                // Trigger the CSV download
                setTimeout(() => {
                    csvLinkRef.current.link.click();
                }, 500);
            } else {
                toast.error("Failed to fetch all trades");
            }
        } catch (error) {
            toast.error("Error exporting trades");
            
        }
    };

    const exportData = filterOrder?.map((tx, key) => ({
        id: key + 1,
        username: tx?.userId?.tradePair || '',
        amount: tx?.amount || '',
        method: tx?.method || '',
        type: tx?.type || '',
        status: tx?.status || '',
        createdAt: new Date(tx?.createdAt).toLocaleString() || ''
    }));
    return (
        <>{loading ? <Loader /> :
            isView ?
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>Order Detail </h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> User Nick Name</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.userId?.nickName} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Pair</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.tradePair} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Bid Amount</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.amount} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Open Amount</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.openPrice} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Wallet Use</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.walletUse} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Order Open</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.createdAt ? new Date(OrderData?.createdAt).toLocaleString().split('T')[0] : ''} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Direction</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.type} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Profit</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.profit} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Re Buy</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.reOrder} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Ip Address</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.ipAddress || '-'} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                        <CFormInput type="text" value={OrderData?.status} readOnly />
                                    </CCol>
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={() => navigate(`/user-info/${OrderData?.userId?._id}`)}>View User</CButton>
                                </div>
                            </form>
                        </div>

                    </div>
                </div>
                :

                <div className="container-fluid mt-4">
                    <CCard className="mb-4">

                        <CCardBody>
                            <DocsExample href="components/widgets/#cwidgetstatsc">
                                <CRow xs={{ gutter: 4 }}>
                                    <CCol xs={6} lg={4} xxl={4} >
                                        <CWidgetStatsC
                                            color="success"
                                            icon={<CIcon icon={cilAvTimer} height={36} />}
                                            value={activeOrder}
                                            title="Active Orders"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={4}>

                                        <CWidgetStatsC
                                            color="primary"
                                            icon={<CIcon icon={cibCodio} height={36} />}
                                            value={closedOrder}
                                            title="Close Orders"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={4}>

                                        <CWidgetStatsC
                                            color="info"
                                            icon={<CIcon icon={cilList} height={36} />}
                                            value={activeOrder+closedOrder}
                                            title="Total Orders"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>


                                </CRow>
                            </DocsExample>
                        </CCardBody>
                    </CCard>
                    <div className='card my-4'>
                        <div className='card-body d-flex flex-wrap gap-3 justify-content-between'>
                            <div className='d-flex  align-items-center'>
                                <h5 className='me-2'> Search-:</h5>
                                <input type='text' placeholder='Enter trade pair' className='form-control' value={searchFilter.tradePair} onChange={(e) => setSearchFilter({ ...searchFilter, tradePair: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Date-:</h5>
                                <input type='date' placeholder='' className='form-control' value={searchFilter.date} onChange={(e) => setSearchFilter({ ...searchFilter, date: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Type-:</h5>
                                <select className='form-select' value={searchFilter.status} onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}>
                                    <option value=''>All</option>
                                    <option value='active'>Active</option>
                                    <option value='closed'>Close</option>
                                </select>
                            </div>
                            <div className='d-flex align-items-center'>
                                <button className="btn btn-success text-white" onClick={handleExport}>
                                    Export to CSV
                                </button>
                                <CSVLink
                                    data={csvData}
                                    filename={"all-Orders.csv"}
                                    className="d-none"
                                    ref={csvLinkRef}
                                    target="_blank"
                                />

                                {/* <CSVLink className="btn btn-success text-white" data={filterOrder} filename={"tade.csv"}>
                                    Export to CSV
                                </CSVLink> */}
                            </div>
                        </div>
                    </div>
                    <div className="card my-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Total Orders</h4>
                            <button className="btn btn-primary" type="button" >
                                {totalOrder}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">ID</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Pair</th>
                                            <th scope="col">Amount </th>
                                            <th scope="col"> Wallet </th>
                                            <th scope="col">Profit </th>
                                            <th scope="col">Type</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterOrder.length > 0 ? (
                                            filterOrder.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{(currentPage - 1) * limit + key + 1}</td>
                                                    <td className=''>{item?.userId?.nickName}</td>
                                                    <td className=''>{item?.tradePair}</td>
                                                    <td className='text-capitalize'>{item?.currency=='usd' ?'$' :'₹'} {item?.amount}</td>
                                                    <td>{item?.walletUse}</td>
                                                    <td className=''>{item?.currency=='usd' ?'$' :'₹'} {item?.profit?.toFixed(2) ||0}</td>
                                                    <td className='text-capitalize'>{item?.type}</td>
                                                    <td className='text-capitalize'>{item?.status}</td>
                                                    <td>
                                                        <button type='button' onClick={() => handleView(item)} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></button>

                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Order found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <div className='d-flex justify-content-between'>
                                <button className='btn btn-outline-secondary' onClick={handlePrevPage} disabled={currentPage === 1}>
                                    Previous
                                </button>
                                <span className='text-white'> Page {currentPage} of {totalPages} </span>
                                <button className='btn btn-outline-primary' onClick={handleNextPage} disabled={currentPage === totalPages}>
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>

                </div>

        }
        </>
    )
}

export default Order