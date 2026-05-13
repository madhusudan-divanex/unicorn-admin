import React, { useEffect, useState } from 'react'
// import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow } from '@coreui/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilPencil, cilTrash } from '@coreui/icons'
import Loader from '../../layout/loader'
import { getApiData, getSecureApiData } from '../../services/api'
import { CSVLink } from 'react-csv'
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'
import { useSelector } from 'react-redux'

function LeaderBoard() {
    const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : ''
    const token = JSON.parse(localStorage.getItem('token'))
    const [isEdit, setIsEdit] = useState();
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const [leaderboardUser,setLeaderBoardUser]=useState()
    const [allLeaderBoard, setAllLeaderBoard] = useState([])
    const [filterLeaderBoard, setFilterLeaderBoard] = useState([])
    const [searchFilter, setSearchFilter] = useState({ nickName: '' })
    const [isView, setIsView] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [dollerRate,setDollerRate]=useState(80)
    const {websiteData}=useSelector(state=>state.admin)
    const limit = 10;


    async function getAllLeaderBoard(page = 1) {
        const result = await getSecureApiData(`get-leaderboard?page=${page}&limit=${limit}`);
        if (result.success) {
            setAllLeaderBoard(result.leaderboard);
            setFilterLeaderBoard(result.leaderboard);
            setCurrentPage(page);
            setTotalPages(result.totalPages);
        } else {
            toast.error(result.message);
        }
    }

    useEffect(() => {
        getAllLeaderBoard();
    }, []);
    useEffect(() => {
        if(!websiteData) return;
        setDollerRate(websiteData.dollerToInr);
    }, [websiteData]);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            getAllLeaderBoard(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            getAllLeaderBoard(currentPage + 1);
        }
    };

    async function handleView(id) {
        const result = await getApiData(`leaderboard-user-data/${id}`)
            if (result.success) {
                setLeaderBoardUser(result.data)
            }
        setIsView(true)
    }
    useEffect(() => {
        if (!allLeaderBoard) return;
        const filtered = allLeaderBoard.filter((tx) => {
            const matchesDate = searchFilter.date
                ? new Date(tx.createdAt).toISOString().split('T')[0] === searchFilter.date
                : true;
            const matchesName = searchFilter.status
                ? tx?.type === searchFilter.status
                : true;
            const matchesStatus = searchFilter.nickName
                ? tx?.name?.toLowerCase().includes(searchFilter.nickName.toLowerCase())
                : true;

            return matchesDate && matchesStatus && matchesName;
        });
        setFilterLeaderBoard(filtered);
    }, [searchFilter, allLeaderBoard]);
    const csvData = filterLeaderBoard?.map((tx, key) => ({
        id: key + 1,
        username: tx?.name || '',
        profit: tx?.totalProfit || 0,
        
    }));
    return (
        <>{loading ? <Loader /> :
            isView ?
                <div className="container-fluid">
                    <div className="card mb-5 user-info">
                        <div className="card-body">
                            <div className='d-flex justify-content-between'>
                                <h5>User Detail </h5>
                            </div>
                            <form>
                                <CRow className="mb-3">
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Nick Name</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.user?.nickName} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Total Profit</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.stats?.totalProfit} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Total Trade</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.stats?.totalTrades} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Min Trade Amount</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.stats?.minAmount} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label">Max Trade Amount</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.stats?.maxAmount} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Country</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.user?.country} readOnly />
                                    </CCol>
                                    <CCol sm={6} className="mb-3">
                                        <CFormLabel htmlFor="title" className="form-label"> Profitable Trades</CFormLabel>
                                        <CFormInput type="text" value={leaderboardUser?.profitableTrade} readOnly />
                                    </CCol>                                   
                                </CRow>
                                <div className='d-flex justify-content-between'>
                                    <CButton type='button' className='btn btn-secondary' onClick={() => setIsView(false)}> Close </CButton>
                                    <CButton type='button' className='btn btn-primary' onClick={() => navigate(`/user-info/${leaderboardUser?.user?._id}`)}>View User</CButton>
                                </div>
                            </form>
                        </div>

                    </div>
                </div>
                :
                <div className="container-fluid mt-4">
                    <div className='card my-4'>
                        <div className='card-body d-flex flex-wrap gap-3 justify-content-between'>
                            <div className='d-flex  align-items-center'>
                                <h5 className='me-2'> Search-:</h5>
                                <input type='text' placeholder='Enter nickname' className='form-control' value={searchFilter.nickName} onChange={(e) => setSearchFilter({ ...searchFilter, nickName: e.target.value })} />
                            </div>
                            {/* <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Date-:</h5>
                                <input type='date' placeholder='' className='form-control' value={searchFilter.date} onChange={(e) => setSearchFilter({ ...searchFilter, date: e.target.value })} />
                            </div>
                            <div className='d-flex align-items-center'>
                                <h5 className='me-2'> Type-:</h5>
                                <select className='form-select' value={searchFilter.status} onChange={(e) => setSearchFilter({ ...searchFilter, status: e.target.value })}>
                                    <option value=''>All</option>
                                    <option value='deposit'>Deposit</option>
                                    <option value='withdraw'>Withdraw</option>
                                </select>
                            </div> */}
                            <div className='d-flex align-items-center'>
                                <CSVLink className="btn btn-success text-white" data={csvData} filename={"leaderboard.csv"}>
                                    Export to CSV
                                </CSVLink>
                            </div>
                        </div>
                    </div>
                    <div className="card my-4">
                        <div className="card-header d-flex justify-content-between">
                            <h4 className="card-title">LeaderBoard</h4>
                            <button className="btn btn-primary" type="button" >
                                {allLeaderBoard?.length}
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="table table-responsive">
                                <table className="table table-bordered ">
                                    <thead>
                                        <tr>
                                            <th scope="col">Position</th>
                                            <th scope="col">Nick Name</th>
                                            <th scope="col">Total Profit </th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filterLeaderBoard?.length > 0 ? (
                                            filterLeaderBoard?.sort((a,b)=>a.position-b.position).map((item, key) => (
                                                <tr key={key}>
                                                    <td scope="row">{(currentPage - 1) * limit + key + 1}</td>
                                                    <td className=''>{item?.name}</td>
                                                    <td className='text-capitalize'>{item?.totalProfit}</td>
                                                    <td>
                                                        <button type='button' onClick={() => handleView(item?.userId)} className='btn btn-info btn-sm text-white mx-1' ><CIcon icon={cilInfo} /></button>
                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6">No LeaderBoard found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                                {/* <div className='d-flex justify-content-between'>
                                    <button className='btn btn-outline-secondary' onClick={handlePrevPage} disabled={currentPage === 1}>
                                        Previous
                                    </button>
                                    <span className='text-white'> Page {currentPage} of {totalPages} </span>
                                    <button className='btn btn-outline-primary' onClick={handleNextPage} disabled={currentPage === totalPages}>
                                        Next
                                    </button>
                                </div> */}
                            </div>
                        </div>
                    </div>

                </div>

        }
        </>
    )
}

export default LeaderBoard