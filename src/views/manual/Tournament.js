import React, { useEffect, useState } from 'react'
import { base_url } from '../../baseUrl';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { cilDelete, cilInfo, cilTrash } from '@coreui/icons';
import Loader from '../../layout/loader';
import { CSVLink } from 'react-csv';
import { getApiData, postApiData, updateApiData } from '../../services/api';
import { CFormLabel } from '@coreui/react';
import { CButton, CCol, CForm, CFormCheck, CFormInput, CFormSelect, CFormTextarea, CRow, CWidgetStatsC } from '@coreui/react'


function Tournament() {
    const navigate = useNavigate()
    const [isCreate, setIsCreate] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [allTournaments, setAllTournaments] = useState([]);
    const [allParticipants, setAllParticipants] = useState([])
    const [searchFilter, setSearchFilter] = useState('');
    const [filterTournament, setFilterTournament] = useState([]);
    const token = JSON.parse(localStorage.getItem('token'))
    const [loading, setLoading] = useState(false)
    const initialFormData = {
        name: '',
        description: '',
        hindiName: '',
        hindiDescription: '',
        startTime: '',
        endTime: '',
        entryFee: '',
        rebuyCost: '',
        numberOfRebuys: '',
        prizePool: '',
        status: 'pending', // default value
        prizePosition: [
            { rank: 1, prize: '' },
        ],
    };
    const formatDateTimeLocal = (date) => {
        if (!date) return '';
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 16);
    };
    const [formData, setFormData] = useState(initialFormData);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleAddRank = () => {
        setFormData(prev => ({
            ...prev,
            prizePosition: [
                ...prev.prizePosition,
                { rank: prev.prizePosition.length + 1, prize: '' }
            ]
        }));
    };
    const handleRemoveRank = (index) => {
        const updated = formData.prizePosition.filter((_, i) => i !== index);
        // Reassign correct rank numbers after removal
        const reRanked = updated.map((item, idx) => ({
            ...item,
            rank: idx + 1
        }));
        setFormData(prev => ({
            ...prev,
            prizePosition: reRanked
        }));
    };

    const handlePrizeChange = (index, value) => {
        const updated = [...formData.prizePosition];
        updated[index].prize = value;
        setFormData(prev => ({
            ...prev,
            prizePosition: updated
        }));
    };

    const [errors, setErrors] = useState({})
    const validateForm = () => {
        const errors = {};
        const {
            name,
            description,
            hindiName,
            hindiDescription,

            startTime,
            endTime,
            entryFee,
            rebuyCost,
            numberOfRebuys,
            prizePool,
            prizePosition,
            status,
        } = formData;

        // Name
        if (!name?.trim()) errors.name = "Tournament name is required";

        // Description
        if (!description?.trim()) errors.description = "Description is required";
        if (!hindiName?.trim()) errors.hindiName = "Tournament name is required";

        // Description
        if (!hindiDescription?.trim()) errors.hindiDescription = "Description is required";

        // Start & End Time
        if (!startTime) errors.startTime = "Start time is required";
        if (!endTime) errors.endTime = "End time is required";
        if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
            errors.endTime = "End time must be after start time";
        }

        // Entry Fee
        if (entryFee==null || entryFee ==undefined) {
            errors.entryFee = "Valid entry fee is required";
        }

       

        // Prize Pool
        if (!prizePool || isNaN(prizePool) || Number(prizePool) < 0) {
            errors.prizePool = "Valid prize pool amount is required";
        }

        // Prize Positions
        prizePosition.forEach((prize, index) => {
            if (!prize.prize || isNaN(prize.prize) || Number(prize.prize) < 0) {
                errors[`prize-${index}`] = `Valid prize amount required for rank ${prize.rank}`;
            }
        });

        // Status
        if (!status) errors.status = "Tournament status is required";

        setErrors(errors); // set error state
        return Object.keys(errors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validateForm()) {
            if (isEdit) {
                const result = await updateApiData('update-tournament', formData)
                if (result.success) {
                    toast.success('Tournament updated')
                    getAllTournaments()
                    setIsCreate(false)
                }
            }
            else {
                const result = await postApiData('add-tournament', formData)
                if (result.success) {
                    toast.success('Tournament created')
                    getAllTournaments()
                    setIsCreate(false)
                }
            }
            // You can send formData to your API here
        } else {
        }
    };

    async function getAllTournaments() {

        const result = await getApiData(`get-tournament`)
        if (result.success) {
            setAllTournaments(result.allTournament);
            setFilterTournament(result.allTournament)

        } else {
            setAllTournaments([])
            toast.error(result.message);
        }
    }
    async function getAllParticipants(id) {
        const result = await getApiData(`get-tournament-data/${id}`)
        if (result.success) {
            setAllParticipants(result.joinUsers);
        } else {
            setAllParticipants([])
            toast.error(result.message);
        }
    }
    useEffect(() => {
        const data = allTournaments.filter(item =>
            item?.name?.toLowerCase()?.includes(searchFilter?.toLowerCase()) ||
            item?.prizePool?.toString().toLowerCase()?.includes(searchFilter?.toLowerCase()) ||
            item?.entryFee?.toString().toLowerCase()?.includes(searchFilter?.toLowerCase())
        );
        setFilterTournament(data);
    }, [searchFilter, allTournaments]);

    useEffect(() => {
        getAllTournaments();
    }, []);

    async function handleDelete(id) {

        const res = await fetch(`${base_url}/delete-tournament/${id}`, {
            method: 'delete',
            headers: {
                'Content-Type': 'application/json',
                'Token': token
            },
        });
        const result = await res.json();
        if (result.success) {
            getAllTournaments()
            toast.success('Tournament deleted')
        } else {
            toast.error(result.message);
        }
    }
    const exportData = filterTournament.map(item => ({
        ...item,
        prizePosition: item.prizePosition
            .map(pos => `Rank ${pos.rank}: ${pos.prize}`)
            .join(', ')
    }));

    return (
        <div>
            {loading ?
                <Loader /> :
                <div className="container-fluid ">
                    {!isCreate ?
                        <>
                            <div className="card">
                                <div className="card-body row ">
                                    {/* <h4 className="card-title">Tournament List</h4> */}
                                    <div className='col-6 d-flex align-items-center'>
                                        <h5 className='me-2'> Search-:</h5> <input type='text' placeholder='Enter name, prize pool, entry fee' className='form-control' value={searchFilter} onChange={(e) => setSearchFilter(e.target.value)} />
                                    </div>
                                    <div className='col-6 d-flex justify-content-between'>
                                        <button onClick={() => {
                                            setFormData(initialFormData)
                                            setIsEdit(false)
                                            setIsCreate(true)
                                        }} className="btn btn-primary text-white">
                                            Create Tournament
                                        </button>
                                        <CSVLink className="btn btn-success text-white" data={exportData} filename={"tournament-data.csv"}>
                                            Export to CSV
                                        </CSVLink>
                                    </div>
                                </div>
                            </div>
                            <div className='card my-4'>
                                <div className="card-body">
                                    <div className="table table-responsive">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    {/* <th>Description</th>
                                            <th>Start Time</th>
                                            <th>End Time</th> */}
                                                    <th>Entry Fee</th>                                                    
                                                    <th>Prize Pool</th>
                                                    <th>Status</th>
                                                    {/* <th>Top Prizes</th> */}
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filterTournament?.length > 0 ? (
                                                    filterTournament
                                                        ?.map((item, key) => (
                                                            <tr key={key}>
                                                                <td>{item?.name}</td>
                                                                {/* <td>{item.description}</td>
                                                        <td>{new Date(item.startTime).toLocaleString()}</td>
                                                        <td>{new Date(item.endTime).toLocaleString()}</td> */}
                                                                <td>{item?.entryFee}</td>
                                                                
                                                                <td>{item?.prizePool}</td>
                                                                <td className="text-capitalize">{item?.status}</td>
                                                                <td className="d-flex">
                                                                    <button
                                                                        type='button'
                                                                        onClick={() => {
                                                                            getAllParticipants(item._id)
                                                                            setFormData({ ...item, tournamentId: item?._id })
                                                                            setIsEdit(true)
                                                                            setIsCreate(true)
                                                                        }}
                                                                        className="btn btn-info btn-sm text-white mx-1"
                                                                    >
                                                                        <CIcon icon={cilInfo} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDelete(item?._id)}
                                                                        className="mx-1 btn btn-danger btn-sm text-white"
                                                                    >
                                                                        <CIcon icon={cilTrash} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="11" className="text-center">
                                                            No tournaments found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>

                                    </div>
                                </div>
                            </div>
                        </> :
                        <>
                            <div className="card my-3 user-info">
                                <div className="card-header">
                                    <div className='d-flex justify-content-between'>
                                        <h5>Tournament Data</h5>
                                    </div>
                                </div>
                                <div className='card-body px-3'>
                                    <form>
                                        <CRow className="mb-3">
                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel htmlFor="name">Tournament Name <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="text"
                                                    value={formData?.name}
                                                    onChange={handleChange}
                                                    name="name"
                                                />
                                                {errors.name && <small className="text-danger">{errors.name}</small>}
                                            </CCol>
                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel htmlFor="name">Tournament Name  in Hindi<small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="text"
                                                    value={formData?.hindiName}
                                                    onChange={handleChange}
                                                    name="hindiName"
                                                />
                                                {errors.hindiName && <small className="text-danger">{errors.hindiName}</small>}
                                            </CCol>
                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel>Start Time <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="datetime-local"
                                                    name="startTime"
                                                    min={!isEdit && new Date().toISOString().slice(0, 16)}
                                                    value={formatDateTimeLocal(formData?.startTime)}
                                                    onChange={handleChange}
                                                />
                                                {errors.startTime && <small className="text-danger">{errors.startTime}</small>}
                                            </CCol>
                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel>
                                                    End Time <small className="text-danger">*</small>
                                                </CFormLabel>
                                                <CFormInput
                                                    type="datetime-local"
                                                    name="endTime"
                                                    min={!isEdit ? new Date().toISOString().slice(0, 16) : undefined}
                                                    value={formatDateTimeLocal(formData?.endTime)}
                                                    onChange={handleChange}
                                                />
                                                {errors.endTime && (
                                                    <small className="text-danger">{errors.endTime}</small>
                                                )}
                                            </CCol>

                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel>Entry Fee <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="number"
                                                    min={0}
                                                    name="entryFee"
                                                    value={formData?.entryFee}
                                                    onChange={handleChange}
                                                />
                                                {errors.entryFee && <small className="text-danger">{errors.entryFee}</small>}
                                            </CCol>

                                            {/* <CCol sm={6} className="mb-3">
                                                <CFormLabel>Rebuy Cost <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="number"
                                                    min={0}
                                                    name="rebuyCost"
                                                    value={formData?.rebuyCost}
                                                    onChange={handleChange}
                                                />
                                                {errors.rebuyCost && <small className="text-danger">{errors.rebuyCost}</small>}
                                            </CCol> */}

                                            {/* <CCol sm={6} className="mb-3">
                                                <CFormLabel>Number of Rebuys <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="number"
                                                    min={0}
                                                    name="numberOfRebuys"
                                                    value={formData?.numberOfRebuys}
                                                    onChange={handleChange}
                                                />
                                                {errors.numberOfRebuys && <small className="text-danger">{errors.numberOfRebuys}</small>}
                                            </CCol> */}

                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel>Prize Pool <small className="text-danger">*</small></CFormLabel>
                                                <CFormInput
                                                    type="number"
                                                    min={0}
                                                    name="prizePool"
                                                    value={formData?.prizePool}
                                                    onChange={handleChange}
                                                />
                                                {errors.prizePool && <small className="text-danger">{errors.prizePool}</small>}
                                            </CCol>


                                            <CCol sm={6} className="mb-3">
                                                <CFormLabel>Status <small className="text-danger">*</small></CFormLabel>
                                                <CFormSelect
                                                    name="status"
                                                    value={formData?.status}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="pending">Pending</option>
                                                    <option value="active">Active</option>
                                                    <option value="completed">Completed</option>
                                                </CFormSelect>
                                                {errors.status && <small className="text-danger">{errors.status}</small>}
                                            </CCol>
                                            <CCol sm={12} className="mb-3">
                                                <CFormLabel htmlFor="description">Description <small className="text-danger">*</small></CFormLabel>
                                                <CFormTextarea
                                                    rows={5}
                                                    type="text"
                                                    value={formData?.description}
                                                    onChange={handleChange}
                                                    name="description"
                                                />
                                                {errors.description && <small className="text-danger">{errors.description}</small>}
                                            </CCol>
                                            <CCol sm={12} className="mb-3">
                                                <CFormLabel htmlFor="description">Description in Hindi<small className="text-danger">*</small></CFormLabel>
                                                <CFormTextarea
                                                    rows={5}
                                                    type="text"
                                                    value={formData?.hindiDescription}
                                                    onChange={handleChange}
                                                    name="hindiDescription"
                                                />
                                                {errors.hindiDescription && <small className="text-danger">{errors.hindiDescription}</small>}
                                            </CCol>
                                            <CCol sm={12} className="mb-3">
                                                <CFormLabel>Prize Positions</CFormLabel>
                                                <CRow className='d-flex flex-column'>
                                                    {formData.prizePosition.map((item, index) => (
                                                        <CCol sm={3} className="mb-2 " key={index}>
                                                            <div className="d-flex align-items-center">
                                                                <CFormInput
                                                                    type="number"
                                                                    placeholder={`Prize for Rank #${item.rank}`}
                                                                    value={item.prize}
                                                                    onChange={(e) => handlePrizeChange(index, e.target.value)}
                                                                />
                                                                {index > 0 && (
                                                                    <CButton
                                                                        type="button"
                                                                        color="danger"
                                                                        size="sm"
                                                                        className="ms-2"
                                                                        onClick={() => handleRemoveRank(index)}
                                                                    >
                                                                        <CIcon icon={cilTrash} className='text-white' />
                                                                    </CButton>
                                                                )}
                                                            </div>
                                                            {errors[`prize-${index}`] && (
                                                                <small className="text-danger">{errors[`prize-${index}`]}</small>
                                                            )}
                                                        </CCol>
                                                    ))}
                                                    <CCol sm={12}>
                                                        <CButton type="button" color="primary" size="sm" onClick={handleAddRank}>
                                                            <i className="fa fa-plus me-1" /> Add Rank
                                                        </CButton>
                                                    </CCol>
                                                </CRow>
                                            </CCol>

                                        </CRow>

                                        <div className="d-flex justify-content-between">
                                            <CButton type="button" className="btn btn-secondary" onClick={() => setIsCreate(false)}>
                                                Cancel
                                            </CButton>
                                            <CButton type="submit" className="btn btn-primary" onClick={handleSubmit}>
                                                {isEdit ? 'Update' : 'Create'} Tournament
                                            </CButton>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            <div className='card my-4'>
                                <div className='card-header'>
                                    Participants Data ({allParticipants?.length})
                                </div>
                                <div className="card-body">
                                    <div className="table table-responsive">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Prize</th>
                                                    <th>Rank</th>
                                                    <th>Status</th>
                                                    {/* <th>Top Prizes</th> */}
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allParticipants?.length > 0 ? (
                                                    allParticipants
                                                        ?.map((item, key) => (
                                                            <tr key={key}>
                                                                <td>{item?.userId?.nickName}</td>
                                                                <td>{item?.prize || 0}</td>
                                                                <td>{item?.rank || 0}</td>
                                                                <td className="text-capitalize">{item?.status}</td>
                                                                <td className="d-flex">
                                                                    <button
                                                                        type='button'
                                                                        onClick={() => {
                                                                            navigate(`/user-info/${item?.userId?._id}`)
                                                                        }}
                                                                        className="btn btn-info btn-sm text-white mx-1"
                                                                    >
                                                                        View user
                                                                    </button>

                                                                </td>
                                                            </tr>
                                                        ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="11" className="text-center">
                                                            No participants found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    }
                </div>
            }
        </div>
    )
}
export default Tournament