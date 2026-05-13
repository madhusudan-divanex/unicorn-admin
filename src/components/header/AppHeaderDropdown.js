import React, { useEffect, useState } from 'react'
import {
  CAvatar,
  CBadge,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import {
  cilBell,
  cilCreditCard,
  cilCommentSquare,
  cilEnvelopeOpen,
  cilFile,
  cilLockLocked,
  cilSettings,
  cilTask,
  cilUser,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'

import avatar8 from './../../assets/images/avatars/8.jpg'
import { toast } from 'react-toastify'
import { base_url } from '../../baseUrl'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAdminData } from '../../redux/slice/adminSlice'

const AppHeaderDropdown = () => {
 const dispatch = useDispatch()
//  const adminData={}
  const { adminData } = useSelector((state) => state.admin)

  useEffect(() => {
    dispatch(fetchAdminData())
  }, [dispatch])
  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <CAvatar src={adminData?.photo ? `${base_url}/${adminData?.photo}` : avatar8} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">     
        <CDropdownHeader className="bg-body-secondary fw-semibold my-2">Settings</CDropdownHeader>        
        <CDropdownItem href="#/admin">
          <CIcon icon={cilSettings} className="me-2" />
          Settings
        </CDropdownItem>      
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
