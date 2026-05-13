import React from 'react'
import { CFooter } from '@coreui/react'

const AppFooter = () => {
  return (
    <CFooter className="px-4" style={{ position: 'sticky', left: '0', right: '0', bottom: '0' }}>
      <div>
        <span className="ms-1">&copy; 2025 Binary.</span>
      </div>
      <div className="ms-auto">
        <span className="me-1">Powered by</span>
        <a href="" rel="noopener noreferrer">
          Binary
        </a>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)
