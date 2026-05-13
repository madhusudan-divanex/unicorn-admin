import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminData, } from '../../redux/slice/adminSlice';
import { getSecureApiData, postApiData } from '../../services/api';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Loader from '../../layout/loader';
import { cilTrash } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
function Admin() {
    const token = JSON.parse(localStorage.getItem('token'))
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [isEye, setIsEye] = useState(false)
    const { adminData, paymentData } = useSelector(state => state.admin)
    const [formData, setFormData] = useState({ demoAmount: 700000, profitPercent: 2, firstBonus: 30, name: '', email: '', password: '', photo: null, authEmail: '', authPassword: '', port: undefined, emailService: '' })
    const dispatch = useDispatch()

    const [paymentForm, setPaymentForm] = useState({ qr: '', description: '', name: "", qrType: "", method: [{ time: '', platForm: '', detail: '' }] })

    useEffect(() => {
        const isOwner = localStorage.getItem('isOwner') === "true";
        if (!isOwner) {
            toast.error("Permission denied");
            navigate(-1)
            return;
        }
        if (adminData) {
            setFormData({ ...adminData, password: "" })
        }
        if (paymentData) {
            setPaymentForm({ ...paymentData, method: paymentData.method || [{ time: '', platForm: '', detail: '' }] })
        }

    }, [adminData, paymentData]);
    async function handleSubmit(e) {
        e.preventDefault()
        const isOwner = localStorage.getItem('isOwner') === "true";
        if (!isOwner) {
            toast.error("Permission denied");
            navigate(-1)
            return;
        }
        const form = new FormData()
        if (formData.email == '' || formData.password == '') {
            toast.error('Email and password is required')
        }
        form.append('email', formData.email)
        form.append('demoAmount', formData.demoAmount)
        form.append('firstBonus', formData.firstBonus)
        form.append('name', formData.name)
        form.append('profitPercent', formData.profitPercent)
        form.append('password', formData.password)
        if (formData.photo) {
            form.append('adminPhoto', formData.photo)
        }
        form.append('authEmail', formData.authEmail)
        form.append('emailService', formData.emailService)
        form.append('authPassword', formData.authPassword)
        form.append('port', formData.port)
        try {
            setLoading(true)
            const result = await postApiData(`admin-profile`, form)
            if (result.success) {
                await dispatch(fetchAdminData())
                toast.success('Admin information updated')
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false)
        }
    }
    async function paymentSubmit(e) {
        e.preventDefault();

        const isOwner = localStorage.getItem('isOwner') === "true";

        if (!isOwner) {
            toast.error("Permission denied");
            navigate(-1);
            return;
        }

        const form = new FormData();

        form.append('name', paymentForm.name);
        form.append('description', paymentForm.description);
        form.append('qrType', paymentForm.qrType);

        const methodData = paymentForm.method.map((m, i) => {

            // agar new file hai to append karo
            if (m.icon instanceof File) {
                form.append(`methodIcon_${i}`, m.icon);
            }

            return {
                platForm: m.platForm,
                time: m.time,
                detail: m.detail,
                icon: !(m.icon instanceof File) ? m.icon : null,
            };
        });

        form.append('method', JSON.stringify(methodData));

        if (paymentForm.qr instanceof File) {
            form.append('qr', paymentForm.qr);
        }

        try {
            setLoading(true);

            const result = await postApiData(`payment-info`, form);

            if (result.success) {
                await dispatch(fetchAdminData());
                toast.success('Payment information updated');
            } else {
                toast.error(result.message);
            }

        } catch (error) {
            toast.error(error.message);

        } finally {
            setLoading(false);
        }
    }
    return (
        <>
            {loading ? <Loader />
                : <div className="container-fluid">

                    <div className="d-flex flex-column w-100">
                        <div className="card my-5">
                            <div className="card-header">
                                <h5>Admin Detail</h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>


                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='name'>Name</label>
                                        <input name='name' type='name' value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className='form-control' />

                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='email'>Email</label>
                                        <input name='email' type='email' required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className='form-control' />
                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='password'>Password</label>
                                        <input name='password' type='password' required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className='form-control' />
                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label">Photo</label>
                                        <input name='photo' type='file' onChange={(e) => setFormData({ ...formData, photo: e.target.files[0] })} className='form-control' />
                                        {formData?.photo && (
                                            <div className="mt-2">
                                                <img
                                                    src={
                                                        formData?.photo instanceof File
                                                            ? URL.createObjectURL(formData?.photo)
                                                            : `${base_url}/${formData?.photo}`
                                                    }
                                                    alt="Preview"
                                                    style={{
                                                        width: '100px',
                                                        height: '100px',
                                                        objectFit: 'cover',
                                                        borderRadius: '8px'
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    {/* <div className=" mb-3">
                                <label className="form-label" htmlFor='profitPercent'>Profit Percent</label>
                                <input name='profitPercent' type='number' min={0} max={100} required value={formData.profitPercent} onChange={(e) => setFormData({ ...formData, profitPercent: e.target.value })} className='form-control' />
                            </div>
                            <div className=" mb-3">
                                <label className="form-label" htmlFor='demoAmount'>Demo Wallet Amount</label>
                                <input name='demoAmount' type='text' required value={formData.demoAmount} onChange={(e) => setFormData({ ...formData, demoAmount: e.target.value })} className='form-control' />
                            </div>
                            <div className=" mb-3">
                                <label className="form-label" htmlFor='firstBonus'>First Order Bonus (%)</label>
                                <input name='firstBonus' min={0} max={100} type='number' required value={formData.firstBonus} onChange={(e) => setFormData({ ...formData, firstBonus: e.target.value })} className='form-control' />
                            </div> */}
                                    <h3>Email Configration</h3>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='emailService'>Email Service</label>
                                        <input name='emailService' type='text' required value={formData.emailService} onChange={(e) => setFormData({ ...formData, emailService: e.target.value })} className='form-control' />
                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='port'>Port</label>
                                        <input name='port' type='number' required value={formData.port} onChange={(e) => setFormData({ ...formData, port: e.target.value })} className='form-control' />
                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='authEmail'>Email</label>
                                        <input name='authEmail' type='email' required value={formData.authEmail} onChange={(e) => setFormData({ ...formData, authEmail: e.target.value })} className='form-control' />
                                    </div>
                                    <div className=" mb-3 position-relative">
                                        <label className="form-label" htmlFor='authPassword'>Password</label>
                                        <input name='authPassword' type={isEye ? 'text' : 'password'} required value={formData.authPassword} onChange={(e) => setFormData({ ...formData, authPassword: e.target.value })} className='form-control' />
                                        <button
                                            type="button"
                                            onClick={() => setIsEye(!isEye)}
                                            className=" btn top-50 end-0 position-absolute"
                                        >
                                            <i className={`bi ${isEye ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                    <button type="submit" className="btn btn-primary" >
                                        Save
                                    </button>
                                </form>
                            </div>
                        </div>
                        <div className="card mb-5">
                            <div className="card-header">
                                <h5>Payment Info</h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={paymentSubmit}>


                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='name'>Name</label>
                                        <input name='name' type='text' value={paymentForm.name} onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })} className='form-control' />

                                    </div>
                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='name'>Qr Type</label>
                                        <input name='name' type='text' placeholder='UPI' value={paymentForm.qrType} onChange={(e) => setPaymentForm({ ...paymentForm, qrType: e.target.value })} className='form-control' />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Methods</label>

                                        {paymentForm.method && paymentForm.method.map((item, index) => (
                                            <div
                                                key={index}
                                                className="p-3 mb-3 border rounded position-relative"
                                            >

                                                {/* Delete Button (Top Right) */}
                                                {paymentForm.method.length > 1 && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger btn-sm position-absolute"
                                                        style={{ top: "10px", right: "10px" }}
                                                        onClick={() => {
                                                            const newMethod = paymentForm.method.filter((_, i) => i !== index);
                                                            setPaymentForm({ ...paymentForm, method: newMethod });
                                                        }}
                                                    >
                                                        <CIcon icon={cilTrash} />
                                                    </button>
                                                )}
                                                {/* Icon Upload */}
                                                <input
                                                    type="file"
                                                    className="form-control mb-2"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        const newMethod = paymentForm.method.map((m, i) =>
                                                            i === index ? { ...m, icon: e.target.files[0] } : m
                                                        );
                                                        setPaymentForm({ ...paymentForm, method: newMethod });
                                                    }}
                                                />

                                                {/* Icon Preview */}
                                                {item.icon && (
                                                    <img
                                                        src={
                                                            item.icon instanceof File
                                                                ? URL.createObjectURL(item.icon)
                                                                : `${base_url}/${item.icon}`
                                                        }
                                                        alt="icon preview"
                                                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', marginBottom: '8px' }}
                                                    />
                                                )}

                                                {/* Platform */}
                                                <input
                                                    type="text"
                                                    className="form-control mb-2"
                                                    placeholder="Platform"
                                                    value={item.platForm || ''}
                                                    onChange={(e) => {
                                                        const newMethod = paymentForm.method.map((m, i) =>
                                                            i === index ? { ...m, platForm: e.target.value } : m
                                                        );
                                                        setPaymentForm({ ...paymentForm, method: newMethod });
                                                    }}
                                                />

                                                {/* Time */}
                                                <input
                                                    type="text"
                                                    className="form-control mb-2"
                                                    placeholder="Time"
                                                    value={item.time || ''}
                                                    onChange={(e) => {
                                                        const newMethod = paymentForm.method.map((m, i) =>
                                                            i === index ? { ...m, time: e.target.value } : m
                                                        );
                                                        setPaymentForm({ ...paymentForm, method: newMethod });
                                                    }}
                                                />

                                                {/* Detail (Textarea Full Width) */}
                                                <textarea
                                                    className="form-control"
                                                    placeholder="Detail"
                                                    rows={3}
                                                    value={item.detail || ''}
                                                    onChange={(e) => {
                                                        const newMethod = paymentForm.method.map((m, i) =>
                                                            i === index ? { ...m, detail: e.target.value } : m
                                                        );
                                                        setPaymentForm({ ...paymentForm, method: newMethod });
                                                    }}
                                                />
                                            </div>
                                        ))}

                                        <button
                                            type="button"
                                            className="btn btn-secondary mt-2"
                                            onClick={() =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    method: [
                                                        ...(paymentForm.method || []),
                                                        { time: '', platForm: '', detail: '' }
                                                    ]
                                                })
                                            }
                                        >
                                            Add Method
                                        </button>
                                    </div>

                                    <div className=" mb-3">
                                        <label className="form-label">Qr</label>
                                        <input name='photo' type='file' onChange={(e) => setPaymentForm({ ...paymentForm, qr: e.target.files[0] })} className='form-control' />
                                        {paymentForm?.qr && (
                                            <div className="mt-2">
                                                <img
                                                    src={
                                                        paymentForm?.qr instanceof File
                                                            ? URL.createObjectURL(paymentForm?.qr)
                                                            : `${base_url}/${paymentForm?.qr}`
                                                    }
                                                    alt="Preview"
                                                    style={{
                                                        width: '100px',
                                                        height: '100px',
                                                        objectFit: 'cover',
                                                        borderRadius: '8px'
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>


                                    <div className=" mb-3">
                                        <label className="form-label" htmlFor='authEmail'>Description</label>
                                        <CKEditor
                                            editor={ClassicEditor}
                                            data={paymentForm.description}
                                            required
                                            config={{
                                                toolbar: [
                                                    'heading', '|',
                                                    'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                                                    'undo', 'redo'
                                                ],
                                                removePlugins: ['ImageUpload', 'EasyImage', 'MediaEmbed'],
                                            }}
                                            onChange={(event, editor) => {
                                                const data = editor.getData();
                                                setPaymentForm(prev => ({ ...prev, description: data }));
                                            }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" >
                                        Save
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>}
        </>



    )
}

export default Admin
