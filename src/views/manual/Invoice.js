// src/App.js
import React, { useRef } from 'react';
import { CContainer, CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CTable, CTableHead, CTableRow, CTableBody, CTableDataCell } from '@coreui/react';
import html2pdf from 'html2pdf.js';
import { base_url } from '../../baseUrl';

const Invoice = ({ deposit ,depositInvoiceClose}) => {
    const invoiceRef = useRef();

    const handleDownload = () => {
        const element = invoiceRef.current;
        const opt = {
            margin: 0.5,
            filename: `invoice_${deposit.orderId}.pdf`,
            image: { type: 'png', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save();
    };

    return (
        <div className='container'>
            <section className='invoice-section mt-5' ref={invoiceRef}>



                <div className="container my-5 p-4 border rounded bg-white" style={{ maxWidth: "800px" }}>

                    <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
                        {/* <h5 className="text-primary m-0">Manga</h5> */}
                        <img src='/logoTwo.jpeg' width={120} height={50} />
                        <h5 className="text-dark text-end m-0">INVOICE</h5>
                    </div>

                    <div className="row mb-4">
                        <div className="col-md-6">
                            {/* <p className='text-dark'><strong className="text-dark">Invoice ID:</strong> {deposit?.orderId || "N/A"}</p> */}
                            <p className='text-dark'><strong className="text-dark">TransactionId ID:</strong> {deposit?.transactionId || "N/A"}</p>
                            <p className="text-dark text-capitalize"><strong className="text-dark">Status:</strong> {deposit?.status || "N/A"}</p>
                            {/* <p>
            <strong className="text-dark">Checkout URL:</strong>{" "}
            <a href={deposit?.checkoutId?.url} target="_blank" rel="noopener noreferrer">
              {deposit?.checkoutId?.url}
            </a>
          </p> */}
                        </div>
                        <div className="col-md-6 text-md-end">                            
                            <p className='text-dark'>
                                <strong className="text-dark ">Amount:</strong>{" "}
                                {deposit
                                    ? `${deposit?.currency?.toUpperCase()} ${parseFloat(deposit?.amountToDeposit).toFixed(2)}`
                                    : "N/A"}
                            </p>
                            {/* <p className="text-dark text-capitalize"><strong className="text-dark">Method:</strong> {deposit?.method}</p> */}

                            {/* <p>
            <strong className="text-dark">Expires At:</strong>{" "}
            {deposit?.checkoutId?.expires_at
              ? new Date(deposit?.checkoutId.expires_at).toLocaleString()
              : "N/A"}
          </p> */}
                        </div>
                    </div>

                    <hr />

                    <div className='row'>
                    <div className="col-md-6">
                        <p className='text-dark d-flex justify-content-between '><strong className="text-dark">Customer Id:</strong> {deposit?.userId?.customId || deposit?.userId?._id}</p>
                        <p className='text-dark d-flex justify-content-between'><strong className="text-dark">Customer Email:</strong> {deposit?.userId?.email || "N/A"}</p>
                        <p className='text-dark d-flex justify-content-between'><strong className="text-dark">Customer Name:</strong> {deposit?.name || "N/A"}</p>
                        
                    </div>
                    <div className="col-md-6">
                        <p className='text-dark d-flex justify-content-between'><strong className="text-dark">Name:</strong> {deposit?.paymentInfoId?.name}</p>
                        <p className='text-dark d-flex justify-content-between'><strong className="text-dark">QR Type:</strong> {deposit?.paymentInfoId?.qrType}</p>

                        <p className='text-dark d-flex justify-content-between'><strong className="text-dark">QR:</strong> <img src={`${base_url}/${deposit?.paymentInfoId?.qr}`} alt="QR Code" width={100} height={100}/></p>
                    </div>
                    
                    </div>
                    <hr />
                    <div className="row">
                        <div className="col-md-6">
                            <p className='text-dark'>
                                <strong className="text-dark">Created At:</strong>{" "}
                                {deposit?.createdAt
                                    ? new Date(deposit?.createdAt).toLocaleString()
                                    : "N/A"}
                            </p>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <p className='text-dark'>
                                <strong className="text-dark">Updated At:</strong>{" "}
                                {deposit?.updatedAt
                                    ? new Date(deposit?.updatedAt).toLocaleString()
                                    : "N/A"}
                            </p>
                        </div>
                    </div>
                </div>

            </section>
            <CRow className="my-4">
                <CCol className="text-center">
                    <CButton color="primary" onClick={() => handleDownload()}>Download</CButton>
                </CCol>
                <CCol className="text-center">
                    <CButton color="secondary" onClick={() => depositInvoiceClose()}>Close</CButton>
                </CCol>
            </CRow>
        </div>
    );
};
// <div ref={invoiceRef}>
//     {/* Company Information */}
//     <CRow className="my-4">
//         <CCardBody>
//         <CCol md={6}>
//             <h3>Company Information</h3>
//             <p><strong>Name:</strong> Binary Trading</p>
//             <p><strong>Address:</strong> 1234 Main St, City, Country</p>
//             <p><strong>Phone:</strong> (123) 456-7890</p>
//             <p><strong>Email:</strong> support@binarytrading.com</p>
//         </CCol>
//         </CCardBody>
//     </CRow>

//     {/* Deposit Information */}
//     <CCard className="my-4">
//         <CCardHeader>
//             <h4>Deposit Information</h4>
//         </CCardHeader>
//         <CCardBody>
//             <CRow>
//                 <CCol md={6}>
//                     <h5>User Information</h5>
//                     <p><strong>Full Name:</strong> {deposit?.firstName} {deposit?.lastName}</p>
//                     <p><strong>Date of Birth:</strong> {new Date(deposit?.dob).toLocaleDateString()}</p>
//                     <p><strong>Email:</strong> {deposit?.userId.email}</p>
//                 </CCol>
//                 <CCol md={6}>
//                     <h5>Deposit Details</h5>
//                     <p><strong>Amount:</strong> ${deposit?.amount}</p>
//                     <p><strong>Method:</strong> {deposit?.method}</p>
//                     <p><strong>Currency:</strong> {deposit?.currency}</p>
//                 </CCol>
//             </CRow>
//         </CCardBody>
//     </CCard>

//     {/* Payment Information */}
//     <CRow className="my-4">
//         <CCol md={6}>
//             <h5>Payment Information</h5>
//             <p><strong>Order ID:</strong> {deposit?.orderId}</p>
//             <p><strong>Payment ID:</strong> {deposit?.paymentId}</p>
//         </CCol>
//         <CCol md={6}>
//             <h5>Status</h5>
//             <p><strong>Status:</strong> {deposit?.status}</p>
//         </CCol>
//     </CRow>

//     {/* Transaction History */}
//     <CCard className="my-4">
//         <CCardHeader>
//             <h5>Transaction History</h5>
//         </CCardHeader>
//         <CCardBody>
//             <CTable striped>
//                 <CTableHead>
//                     <CTableRow>
//                         <th>Transaction Date</th>
//                         <th>Amount</th>
//                         <th>Status</th>
//                     </CTableRow>
//                 </CTableHead>
//                 <CTableBody>
//                     {/* Loop through the transactions, for example */}
//                     <CTableRow>
//                         <CTableDataCell>{new Date(deposit?.createdAt).toLocaleDateString()}</CTableDataCell>
//                         <CTableDataCell>${deposit?.amount}</CTableDataCell>
//                         <CTableDataCell>{deposit?.status}</CTableDataCell>
//                     </CTableRow>
//                 </CTableBody>
//             </CTable>
//         </CCardBody>
//     </CCard>

//     {/* Footer */}
// </div>

export default Invoice
