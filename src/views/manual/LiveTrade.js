import React, { useEffect, useState } from 'react'
import { getApiData, getSecureApiData } from '../../services/api';
import CIcon from '@coreui/icons-react';
import { cilAvTimer, cilCash, cilGamepad, cilGraph, cilInfo, cilMoney, cilPeople, cilThumbDown, cilThumbUp, cilUser } from '@coreui/icons';
import { toast } from 'react-toastify';
import { CButton, CCard, CCardBody, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'
import { DocsExample } from '../../components';
import { Link } from 'react-router-dom';

function LiveTrade() {
    const [searchFilter, setSearchFilter] = useState({ tradePair: '', date: null, status: 'pending' })
    const [allTrade, setAllTrade] = useState([])
    const [totalTrade, setTotalTrade] = useState(0);
    const [allPair, setAllPair] = useState([])
    const [key, setKey] = useState('stocks')
    const [isView, setIsView] = useState(false)
    const [tradeData, setTradeData] = useState()
    const [upAmount, setUpAmount] = useState(0)
    const [downAmount, setDownAmount] = useState(0)
    const [totalAmount, setTotalAmount] = useState(0)
    const [upTrade, setUpTrade] = useState(0)
    const [downTrade, setDownTrade] = useState(0)
    const [totalTrades, setTotalTrades] = useState(0)
    const [filterTrade, setFilterTrade] = useState([])
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [nextCursor, setNextCursor] = useState(null);
    const [prevCursors, setPrevCursors] = useState([]);
    const [currentCursor, setCurrentCursor] = useState(null);
    const [filterMarktes, setFilterMarktes] = useState([])
    const [stocksPair, setStocksPair] = useState([])
    const limit = 10;

    async function getAllTrade(page = 1) {
        const { tradePair, status, date } = searchFilter;
        let query = `get-live-trade?page=${page}&limit=${limit}`;
        if (tradePair) query += `&tradePair=${encodeURIComponent(tradePair)}`;
        if (status) query += `&status=${status}`;
        if (date) query += `&date=${new Date(date).toISOString()}`;

        const result = await getSecureApiData(query);
        if (result.success) {
            const trades = result.allTrade;
            setAllTrade(trades);
            setTotalTrade(result.livePending);
            setFilterTrade(trades);
            setCurrentPage(page);
            setTotalPages(result.totalPages);
            // ✅ Compute statistics

            // ✅ Update state
            setUpAmount(result.upAmount);
            setDownAmount(result.downAmount);
            setTotalAmount(result.totalAmount);
            setUpTrade(result.upTrade);
            setDownTrade(result.downTrade);
            setTotalTrades(result.livePending);
        } else {
            if (result.message === 'Session Timeout') {
                localStorage.clear();
                navigate('/');
            }
            toast.error(result.message);
        }
    }
    useEffect(() => {
        getAllTrade();
    }, []);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllTrade(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllTrade(currentPage + 1);
        }
    };

    async function handleView(item) {

        setTradeData(item)
        setIsView(true)
    }
    useEffect(() => {
        if (!allTrade) return;
        setTimeout(() => {
            getAllTrade()
        }, 500)

    }, [searchFilter]);

    async function getPairData(cursor = null, isNext = true, market = key, isInitial = false) {
        try {
            const searchParam = searchFilter.tradePair ? `&search=${searchFilter.tradePair}` : '';
            const query = cursor
                ? `all-pair?cursor=${cursor}&market=${market}${searchParam}`
                : `all-pair?market=${market}${searchParam}`;
            // const query = cursor ? `all-pair?cursor=${cursor}&market=${market}` : `all-pair?market=${market}`;
            const result = await getApiData(query);

            if (result.success) {
                // For initial load: reset everything
                if (isInitial) {
                    setPrevCursors([]);
                    setCurrentCursor(null);
                }
                if (isNext && !isInitial) {
                    setPrevCursors(prev => [...prev, currentCursor]);
                }
                if (key == 'stocks') {
                    setStocksPair(result?.allPair?.results);
                    setFilterMarktes(result?.allPair?.results);
                }
                else if (key == 'fx') {
                    setCurrencyPair(result?.allPair?.results)
                    setFilterMarktes(result?.allPair?.results)
                }
                else if (key == 'crypto') {
                    setCryptoPair(result?.allPair?.results)
                    setFilterMarktes(result?.allPair?.results)
                }
                setCurrentCursor(cursor); // Set the new cursor
                setNextCursor(result?.nextCursor);
            }
        } catch (error) {
            console.log(error)
            toast.error(error?.message || 'An error occurred');
        }
    }

    useEffect(() => {
        getPairData(null, true, key, true);
    }, [key]);

    return (
        <div className='container-fluid'>
            {isView ?
                <div className="container-fluid">
                    <div className="card mb-5 ">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>Trade Detail </h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> User Nick Name</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.userId?.nickName} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Pair</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.tradePair} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Bid Amount</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.amount} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Open Amount</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.openPrice} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Wallet Use</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.walletUse} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Trade Open</CFormLabel>
                                        <CFormInput type="date" value={tradeData?.createdAt ? new Date(tradeData?.createdAt).toISOString().split('T')[0] : ''} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Direction</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.type} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Ip Address</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.ipAddress || '-'} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Status</CFormLabel>
                                        <CFormInput type="text" value={tradeData?.status} readOnly />
                                    </CCol>
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={() => navigate(`/user-info/${tradeData?.userId?._id}`)}>View User</CButton>
                                </div>
                            </form>
                        </div>

                    </div>
                </div>
                :
                <>
                    <CCard className="mb-4">
                        <CCardBody>
                                <CRow xs={{ gutter: 4 }}>
                                    <CCol xs={6} lg={4} xxl={2} >

                                        <CWidgetStatsC
                                            color="info"
                                            icon={<CIcon icon={cilGraph} height={36} />}
                                            value={totalTrades}
                                            title="Total Trades"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={2}>
                                        <CWidgetStatsC
                                            color="success"
                                            icon={<CIcon icon={cilThumbUp} height={36} />}
                                            value={upTrade}
                                            title="Up Trades"
                                            inverse
                                            progress={{ value: 100 }}
                                        />
                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={2}>
                                        <CWidgetStatsC
                                            color="warning"
                                            icon={<CIcon icon={cilThumbDown} height={36} />}
                                            value={downTrade}
                                            title="Down Trade"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={2}>
                                        <CWidgetStatsC
                                            color="primary"
                                            icon={<CIcon icon={cilMoney} height={36} />}
                                            value={upAmount}
                                            title="Up Amount"
                                            inverse
                                            progress={{ value: 100 }}
                                        />
                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={2}>
                                        <CWidgetStatsC
                                            color="danger"
                                            icon={<CIcon icon={cilCash} height={36} />}
                                            value={downAmount}
                                            title="Down Amount"
                                            inverse
                                            progress={{ value: 100 }}
                                        />

                                    </CCol>
                                    <CCol xs={6} lg={4} xxl={2}>
                                        <CWidgetStatsC
                                            color="secondary"
                                            icon={<CIcon icon={cilMoney} height={36} />}
                                            value={totalAmount}
                                            title="Total Amount"
                                            inverse
                                            progress={{ value: 100 }}
                                        />
                                    </CCol>
                                </CRow>
                        </CCardBody>
                    </CCard>
                    <div className='card my-4'>
                        <div className='card-body'>
                            <div className='d-flex  align-items-center justify-content-between gap-5'>
                                <h5 className='me-2 form-control-plaintext'> Search Trade Pair-:</h5>
                                <input type='text' placeholder='Enter trade pair eg-: AAPL,TSLA...' className='form-control' value={searchFilter.tradePair} onChange={(e) => setSearchFilter({ ...searchFilter, tradePair: e.target.value })} />
                            </div>                            
                        </div>
                    </div>
                    <div className="card my-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">Total Live Trade</h4>
                            <button className="btn btn-primary" type="button" >
                                {totalTrade}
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
                                            <th scope="col">Type</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterTrade.length > 0 ? (
                                            filterTrade.map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{(currentPage - 1) * limit + key + 1}</td>
                                                    <td className=''>{item?.userId?.nickName}</td>
                                                    <td className=''>{item?.tradePair}</td>
                                                    <td className='text-capitalize'>{item?.currency=='usd' ?'$' :'₹'} {item?.amount}</td>
                                                    <td className='text-capitalize'>{item?.type}</td>
                                                    <td>
                                                        <button type='button' onClick={() => handleView(item)} className='btn btn-info btn-sm text-white mx-1' >
                                                        <CIcon icon={cilInfo} /></button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No Trade found</td>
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
                </>}
        </div>
    )
}

export default LiveTrade
