import React, { useEffect, useRef, useState } from 'react';
import { CChartLine } from '@coreui/react-chartjs';
import { getStyle } from '@coreui/utils';
import { base_url } from '../../baseUrl';
import { Link, useNavigate } from 'react-router-dom';
import Loader from '../../layout/loader';
import { getApiData, getSecureApiData } from '../../services/api';

const MainChart = (props) => {
  const chartRef = useRef(null);
  const [daySignUpData, setDaySignUpData] = useState([])
  const [weekSignUpData, setWeekSignUpData] = useState([])
  const navigate = useNavigate()
  const [userData, setUserData] = useState([]);
  const [labels, setLabels] = useState([]);
  const [dataValues, setDataValues] = useState([]);
  const token = JSON.parse(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false)
  const option = props.selectedOption; // 'Daily' or 'Weekly'

  async function getDashboard() {
    const result = await getSecureApiData(`admin-dashboard`)
    if (result.success) {
      setDaySignUpData(result.dayWiseSignUp);
      setWeekSignUpData(result.weekWiseSignUp);
      setUserData({
        daywiseSignup: result.dayWiseSignUp,
        weekwiseSignup: result.weekWiseSignUp
      });
    } else {
      setUserData({ daywiseSignup: [], weekwiseSignup: [] }); // optional fallback
      toast.error(result.message);
    }
  }
  useEffect(() => {
    getDashboard()
  }, [])
  useEffect(() => {
    if (option === 'Daily') {
      // Prepare the last 6 days
      const today = new Date();
      const dates = [];
      for (let i = 5; i >= 0; i--) {
        const pastDate = new Date(today);
        pastDate.setDate(today.getDate() - i);
        const formattedDate = pastDate.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
        });
        dates.push(formattedDate);
      }
      setLabels(dates);

      const dailyData = userData.daywiseSignup || [];
      const dailySignUps = dates.map((date, index) => {

        return dailyData[index] || 0;
      });


      setDataValues(dailySignUps);
    }

    if (option === 'Weekly') {
      // Prepare the last 6 weeks
      const today = new Date();
      const weeks = [];
      for (let i = 5; i >= 0; i--) {
        const pastDate = new Date(today);
        pastDate.setDate(today.getDate() - (i * 7)); // Subtract i * 7 days to get week start date
        const formattedWeek = pastDate.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
        });
        weeks.push(formattedWeek);
      }
      setLabels(weeks);

      const weeklyData = userData.weekwiseSignup || [];


      const weeklySignUps = weeks.map((item, index) => {
        return weeklyData[index] || 0;
      });


      setDataValues(weeklySignUps);
      setLoading(false)
    }
  }, [option, userData]);




  const maxYValue = dataValues.length > 0 ? Math.max(...dataValues) : 1; // Avoid 0 max

  const stepSize = Math.ceil(maxYValue / 5); // Step size calculation

  useEffect(() => {
    document.documentElement.addEventListener('ColorSchemeChange', () => {
      if (chartRef.current) {
        setTimeout(() => {
          chartRef.current.options.scales.x.grid.borderColor = getStyle('--cui-border-color-translucent');
          chartRef.current.options.scales.x.grid.color = getStyle('--cui-border-color-translucent');
          chartRef.current.options.scales.x.ticks.color = getStyle('--cui-body-color');
          chartRef.current.options.scales.y.grid.borderColor = getStyle('--cui-border-color-translucent');
          chartRef.current.options.scales.y.grid.color = getStyle('--cui-border-color-translucent');
          chartRef.current.options.scales.y.ticks.color = getStyle('--cui-body-color');
          chartRef.current.update();
        });
      }
    });
  }, [chartRef]);

  return (
    <div > {loading ? <Loader /> :

      <CChartLine
        ref={chartRef}
        style={{ height: '300px', marginTop: '40px' }}
        data={{
          labels: labels, // Dynamic labels based on the option (Daily or Weekly)
          datasets: [
            {
              label: 'Sign-ups',
              backgroundColor: `rgba(${getStyle('--cui-info-rgb')}, .1)`,
              borderColor: getStyle('--cui-info'),
              pointHoverBackgroundColor: getStyle('--cui-info'),
              borderWidth: 2,
              data: dataValues, // Dynamic data values based on the option
              fill: true,
            },
          ],
        }}
        options={{
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
            },
          },
          scales: {
            x: {
              grid: {
                color: getStyle('--cui-border-color-translucent'),
                drawOnChartArea: false,
              },
              ticks: {
                color: getStyle('--cui-body-color'),
              },
            },
            y: {
              beginAtZero: true,
              border: {
                color: getStyle('--cui-border-color-translucent'),
              },
              grid: {
                color: getStyle('--cui-border-color-translucent'),
              },
              max: maxYValue, // Dynamically set the max Y value
              ticks: {
                color: getStyle('--cui-body-color'),
                maxTicksLimit: 5,
                stepSize: stepSize, // Dynamically set the step size for ticks
              },
            },
          },
          elements: {
            line: {
              tension: 0.4,
            },
            point: {
              radius: 0,
              hitRadius: 10,
              hoverRadius: 4,
              hoverBorderWidth: 3,
            },
          },
        }}

      />
    }
    </div>
  );
};



export default MainChart;
