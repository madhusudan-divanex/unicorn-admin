import React from 'react';
import { CChartBar, CChartLine } from '@coreui/react-chartjs';

const DepositWithdrawChart = ({ monthlyData }) => {
  const labels = monthlyData?.map(item => item.month);
  const depositData = monthlyData?.map(item => item.deposit);
  const withdrawData = monthlyData?.map(item => item.withdraw);

  return (
    <div className="">
      {/* <h5 className="mb-3">Deposits vs Withdrawals (Last 6 Months)</h5> */}

    <CChartLine
      data={{
        labels,
        datasets: [
          {
            label: 'Deposit',
            borderColor: '#00d563', // green
            backgroundColor: 'rgba(0, 213, 99, 0.2)',
            data: depositData,
            fill: true,
            tension: 0.4,
          },
          {
            label: 'Withdraw',
            borderColor: '#f86c6b', // red
            backgroundColor: 'rgba(248, 108, 107, 0.2)',
            data: withdrawData,
            fill: true,
            tension: 0.4,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                return `$ ${context.raw}`;
              },
            },
          },
          title: {
            display: true,
            text: 'Deposits and Withdrawals (Last 6 Months)',
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: value => `$ ${value}`,
            },
          },
        },
      }}
    />
    </div>
  );
};

export default DepositWithdrawChart;
