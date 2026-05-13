import React, { useEffect, useState } from 'react'
import {
  CCard,
  CAvatar,
  CButton,
  CButtonGroup,
  CCardBody,
  CCardGroup,
  CCardHeader,
  CCardFooter,
  CProgress,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CCol,
  CLink,
  CWidgetStatsB,
  CWidgetStatsC,
  CWidgetStatsE,
  CWidgetStatsF,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowRight,
  cilBell,
  cilPeople,
  cibBuffer,
  cilEnvelopeLetter,
  cilLocationPin,
  cilBookmark,
  cilTouchApp,
  cilCloudDownload,
  cilUser,
  cilUserFemale,
  cilGamepad,
  cilChart,
  cilGraph,
  cilSend,
  cilMoney,
  cibCashapp,
  cilCash,
  cilThumbUp,
  cilThumbDown,
} from '@coreui/icons'
import DocsExample from '../../components/DocsExample'
import {
  CChartBar,
  CChartDoughnut,
  CChartLine,
  CChartPie,
  CChartPolarArea,
  CChartRadar,
} from '@coreui/react-chartjs'
import DocsLink from '../../components/DocsLink'
import WidgetsDropdown from '../widgets/WidgetsDropdown'
import MainChart from './MainChart'
import { data, Link, useLocation, useNavigate } from 'react-router-dom'
import { base_url } from '../../baseUrl'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Loader from '../../layout/loader'
import { getApiData, getSecureApiData } from '../../services/api'
import DepositWithdrawChart from './DepositWithdrawChart'
import { setWebsiteData } from '../../redux/slice/adminSlice'
import { useDispatch } from 'react-redux'

// import html2canvas from 'html2canvas';
const Dashboard = () => {
  const dispatch=useDispatch()
  const progressGroupExample2 = [
    { title: 'Male', icon: cilUser, value: 53 },
    { title: 'Female', icon: cilUserFemale, value: 43 },
  ]
  const random = () => Math.round(Math.random() * 100)
  const [totalUsers, setToatalUsers] = useState(0)
  const [activeTab, setActiveTab] = useState('daily');
  const [incomeReport, setIncomeReport] = useState()
  const [totalDeposit, setToatalDeposit] = useState(0)
  const [lossPercentage, setLossPercentage] = useState(0)
  const [winPercentage, setWinPercentage] = useState(0)
  const [totalWithdraw, setToatalWithdraw] = useState(0)
  const [totalTrades, setTotalTrades] = useState(0)
  const [activeUser, setActiveUser] = useState(0)
  const [totalJoinTournament, setTotalJoinTournament] = useState(0)
  const [signUpExport, setSignUpExport] = useState(false)
  const [transactionData, setTransactionData] = useState([])
  const [daySignUpData, setDaySignUpData] = useState([])
  const [weekSignUpData, setWeekSignUpData] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const [userData, setUserData] = useState([])
  const [funnelData, setFunnelData] = useState([])
  const [dayWiseTrade, setDayWiseTrade] = useState([])
  const token = JSON.parse(localStorage.getItem('token'))
  const [selectedOption, setSelectedOption] = useState('Daily');
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");

  const filteredData = funnelData.filter(item => {
    const matchesCategory = category ? item.category === category : true;
    const matchesLocation = location ? item.location === location : true;
    return matchesCategory && matchesLocation;
  });


  const exportSignUpAsPDF = () => {
    const input = document.getElementById('exportSignupGraphs');
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('signup-graphs.pdf');
    });
  };


  const handleButtonClick = (value) => {
    // Check if the value is already selected, prevent setting the state if it's the same
    if (value !== selectedOption) {
      setSelectedOption(value);
    }
  };


  const renderReport = (type) => {
    if (!incomeReport || !incomeReport[type]) return <p>No data</p>;
    const data = incomeReport[type];

    return (
      <CRow className='mt-2'>
        <CCol lg={6} className='mt-2'><strong>Total Trades:</strong> {data.totalTrades}</CCol>
        <CCol lg={6} className='mt-2'><strong>Wins:</strong> {data.winCount}</CCol>
        <CCol lg={6} className='mt-2'><strong>Losses:</strong> {data.lossCount}</CCol>
        <CCol lg={6} className='mt-2'><strong>Total Profit:</strong> $ {data.adminIncome}</CCol>
      </CRow>
    );
  };

  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Free Users',
        backgroundColor: '#123841',
        borderColor: 'rgba(220, 220, 220, 1)',
        pointBackgroundColor: 'rgba(220, 220, 220, 1)',
        pointBorderColor: '#fff',
        data: [],
      },
      {
        label: 'Pro Users',
        backgroundColor: '#14a077',
        borderColor: 'rgba(151, 187, 205, 1)',
        pointBackgroundColor: 'rgba(151, 187, 205, 1)',
        pointBorderColor: '#fff',
        data: [],
      },
    ],
  });
  const getLast6Months = () => {
    const months = [];
    const currentDate = new Date();

    // Loop to get the last 6 months
    for (let i = 5; i >= 0; i--) {
      const month = new Date(currentDate);
      month.setMonth(currentDate.getMonth() - i);
      months.push(month.toLocaleString('default', { month: 'short' })); // 'short' will give the month name like Jan, Feb, etc.
    }

    return months;
  };
  const getMonthlyData = (dataArray) => {
    //console.log(dataArray)
    // Month names mapping for comparison (1-based index)
    const monthNames = {
      'Jan': 1,
      'Feb': 2,
      'Mar': 3,
      'Apr': 4,
      'May': 5,
      'Jun': 6,
      'Jul': 7,
      'Aug': 8,
      'Sep': 9,
      'Oct': 10,
      'Nov': 11,
      'Dec': 12,
    };

    const last6Months = getLast6Months(); // Get the last 6 months
    const monthlyData = last6Months.map((month) => {
      // Ensure dataArray is not undefined and proceed with the logic
      if (dataArray) {
        // Find the matching data for the current month
        const monthData = dataArray.find((item) => {
          const itemMonth = item.month; // The month from the API data (1-based)
          const currentMonth = monthNames[month]; // Convert 'Jan', 'Feb', etc. to 1, 2, etc.

          return itemMonth === currentMonth; // Compare the month
        });

        // Return the count for the month or 0 if not found
        return monthData ? monthData.count : 0;
      }
      //console.log("undefined")
      return 0; // Return 0 if dataArray is undefined or empty
    });

    return monthlyData; // Return the array of data for the last 6 months
  };

  async function getDashboard() {
    const result = await getSecureApiData(`admin-dashboard`)
    if (result.success) {
      
      setDaySignUpData(result.dayWiseSignUp);
      setWeekSignUpData(result.weekSignUpData)
      setDayWiseTrade(result.dayWiseTradeCount)
      setTransactionData(result.transactionData)
      setToatalUsers(result.totalUsers)
      setTotalTrades(result.totalTrades)
      setToatalWithdraw(result.totalWithdraw)
      setActiveUser(result.activeUsers)
      setLossPercentage(result.lossPercentage)
      setWinPercentage(result.winPercentage)
      setToatalDeposit(result?.totalDeposit)
      setTotalJoinTournament(result.totalJoinTournament)

    } else {
      
      // setAllUsers([])
      toast.error(result.message);
    }
    setLoading(false)

  }
  async function getIncomeReport() {
    const result = await getSecureApiData('get-income-report')
    if (result.success) {
      setIncomeReport(result.report)
    }
  }
  useEffect(() => {
    getDashboard()
    getIncomeReport()
    getWebsiteData()
  }, [])
  async function getWebsiteData() {
    const result = await getApiData('get-website-setting')
    if (result.success) {
      dispatch(setWebsiteData(result.setting))
    }
  }


  const [sysData, setSysData] = useState({})
  const labels = dayWiseTrade?.map(item => item.day); // ['Mon', 'Tue', 'Wed', ...]
  const data = dayWiseTrade?.map(item => item.trades); // [10, 12, 7, 9, ...]
  return (
    <>{loading ?
      <Loader /> :
      <>

        <CCard className="mb-4">

          <CCardBody>
            <CRow xs={{ gutter: 4 }}>
              <CCol xs={6} lg={4} xxl={2} >
                <Link to='/user-list'>
                  <CWidgetStatsC
                    color="info"
                    icon={<CIcon icon={cilPeople} height={36} />}
                    value={totalUsers}
                    title="Total Users"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>
              <CCol xs={6} lg={4} xxl={2}>
                <Link to=''>
                  <CWidgetStatsC
                    color="success"
                    icon={<CIcon icon={cilGraph} height={36} />}
                    value={totalTrades}
                    title="Total Trades"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>
              <CCol xs={6} lg={4} xxl={2}>
                <Link to='/tournament'>
                  <CWidgetStatsC
                    color="warning"
                    icon={<CIcon icon={cilGamepad} height={36} />}
                    value={totalJoinTournament}
                    title="Join Tournament"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>
              <CCol xs={6} lg={4} xxl={2}>
                <Link to='/transaction'>
                  <CWidgetStatsC
                    color="primary"
                    icon={<CIcon icon={cilMoney} height={36} />}
                    value={totalDeposit}
                    title="Total Deposit"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>
              <CCol xs={6} lg={4} xxl={2}>
                <Link to='/transaction'>
                  <CWidgetStatsC
                    color="danger"
                    icon={<CIcon icon={cilCash} height={36} />}
                    value={totalWithdraw}
                    title="Total Withdraw"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>
              <CCol xs={6} lg={4} xxl={2}>
                <Link to='/user-list'>
                  <CWidgetStatsC
                    color="secondary"
                    icon={<CIcon icon={cilUser} height={36} />}
                    value={activeUser}
                    title="Active Users"
                    inverse
                    progress={{ value: 100 }}
                  />
                </Link>
              </CCol>

            </CRow>
          </CCardBody>
        </CCard>
        {/* <WidgetsDropdown className="mb-4" /> */}
        <CCard className="mb-4" id="exportSignupGraphs">
          <CCardHeader>
            <CRow>
              <CCol sm={5}>
                <h4 id="" className="card-title mb-0">
                  New Signup
                </h4>
                {/* <div className="small text-body-secondary">January-Apr.2025</div> */}
              </CCol>
              <CCol sm={7} className="d-none d-md-block">
                <CButton color="primary" className="float-end" onClick={() => exportSignUpAsPDF()} >
                  <CIcon icon={cilCloudDownload} />
                </CButton>
                <CButtonGroup className="float-end me-3">
                  {['Daily', 'Weekly'].map((value) => (
                    <CButton
                      color="outline-secondary"
                      key={value}
                      className="mx-0"
                      active={selectedOption === value}
                      onClick={() => handleButtonClick(value)}

                    >
                      {value}
                    </CButton>
                  ))}
                </CButtonGroup>
              </CCol>
            </CRow>
          </CCardHeader>
          <CCardBody>
            <MainChart selectedOption={selectedOption} exportData={signUpExport} />
          </CCardBody>
        </CCard>


        <CRow>
          <CCol lg={6} sm={12}>
            <CCard className="mb-4">
              <CCardHeader>
                Trades in the Last 7 Days <DocsLink name="" />
              </CCardHeader>
              <CCardBody>
                <Link to='/trade'>
                  {/* <CChartBar
                    data={dayWiseTrade} // Use the dynamic chart data
                  /> */}
                  <CChartBar
                    data={{
                      labels: labels,
                      datasets: [
                        {
                          label: 'Number of Trades',
                          backgroundColor: '#00d563',
                          data: data,
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          display: false,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            stepSize: 1,
                          },
                          title: {
                            display: true,
                            text: 'Trades',
                          },
                        },
                        x: {
                          title: {
                            display: true,
                            text: 'Day',
                          },
                        },
                      },
                    }}
                  />
                </Link>
              </CCardBody>
            </CCard>
          </CCol>
          <CCol lg={6} sm={12}>
            <CCard className="">
              <CCardHeader>
                Deposits vs Withdrawals (Last 6 Months)
              </CCardHeader>
              <CCardBody>
                <Link to='/transaction'>
                  <DepositWithdrawChart monthlyData={transactionData} />
                </Link>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
        <CRow>
          <CCol lg={6} sm={12}>
            <CCard className="mb-4">
              <CCardHeader>
                Income Report <DocsLink name="" />
              </CCardHeader>
              <CCardBody>
                <CNav variant="tabs" role="tablist">
                  <CNavItem>
                    <CNavLink
                      active={activeTab === 'daily'}
                      onClick={() => setActiveTab('daily')}
                    >
                      Daily
                    </CNavLink>
                  </CNavItem>
                  <CNavItem>
                    <CNavLink
                      active={activeTab === 'weekly'}
                      onClick={() => setActiveTab('weekly')}
                    >
                      Weekly
                    </CNavLink>
                  </CNavItem>
                  <CNavItem>
                    <CNavLink
                      active={activeTab === 'monthly'}
                      onClick={() => setActiveTab('monthly')}
                    >
                      Monthly
                    </CNavLink>
                  </CNavItem>
                </CNav>

                <CTabContent>
                  <CTabPane visible={activeTab === 'daily'}>
                    {loading ? <CSpinner color="primary" /> : renderReport('daily')}
                  </CTabPane>
                  <CTabPane visible={activeTab === 'weekly'}>
                    {loading ? <CSpinner color="primary" /> : renderReport('weekly')}
                  </CTabPane>
                  <CTabPane visible={activeTab === 'monthly'}>
                    {loading ? <CSpinner color="primary" /> : renderReport('monthly')}
                  </CTabPane>
                </CTabContent>
              </CCardBody>
            </CCard>
          </CCol>
          <CCol lg={6} sm={12}>
            <CCard className="mb-4">
              <Link to='/trade' className='text-white'>
                <CCardHeader>
                  Trade Success Rate <DocsLink name="" />
                </CCardHeader>
                <CCardBody>
                  <div className="progress-group mb-4" >
                    <div className="progress-group-header">
                      <CIcon className="me-2" icon={cilThumbUp} size="lg" />
                      <span>Win</span>
                      <span className="ms-auto fw-semibold">{winPercentage}%</span>
                    </div>
                    <div className="progress-group-bars">
                      <CProgress thin color="warning" value={winPercentage} />
                    </div>
                  </div>
                  <div className="progress-group mb-4" >
                    <div className="progress-group-header">
                      <CIcon className="me-2" icon={cilThumbDown} size="lg" />

                      <span>Loss</span>
                      <span className="ms-auto fw-semibold">{lossPercentage}%</span>
                    </div>
                    <div className="progress-group-bars">
                      <CProgress thin color="warning" value={lossPercentage} />
                    </div>
                  </div>
                </CCardBody>
              </Link>
            </CCard>
          </CCol>

        </CRow>
      </>
    }
    </>
  )
}

export default Dashboard
