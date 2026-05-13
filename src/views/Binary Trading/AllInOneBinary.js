import React, { useState } from 'react'
import Footer from './AboutUs'
import FooterBanner from './Faq'
import GeneralInfo from './GeneralInfo'
import Trusted from './Feature'

import { CTab, CTabContent, CTabList, CTabPanel, CTabs } from '@coreui/react'
import Menu from './Review'
import HomeData from './HomeData'
import AboutUs from './AboutUs'
import Faq from './Faq'
import Review from './Review'
import Feature from './Feature'
import HowItWork from './HowItWork'
import Partner from './Partner'
import PartnerFeature from './AboutFeature'
import PartnerCategory from './PartnerCategory'
import GeneralSetting from './GeneralSetting'
function AllInOne() {
  const [activeKey, setActiveKey] = useState('general')
  return (
    <div>
      <div className='container mt-4'>
        <CTabs activeItemKey={activeKey} onActiveItemChange={setActiveKey}>
          <CTabList variant="tabs">
            <CTab itemKey="general">General</CTab>
            <CTab itemKey="home">Home</CTab>
            <CTab itemKey="about">About Us</CTab>
            <CTab itemKey="partner-feature">About Feature</CTab>
            <CTab itemKey="faq">Faq</CTab>
            <CTab itemKey="review">Review</CTab>
            <CTab itemKey="feature">Feature</CTab>
            <CTab itemKey="howitwork">How It Works</CTab>
            <CTab itemKey="partner">Partner</CTab>
            {/* <CTab itemKey="partner-category">Partner Stats</CTab> */}
            <CTab itemKey="general-setting">General Setting</CTab>
          </CTabList>
          <CTabContent>
            <CTabPanel className="p-3" itemKey="home">
              <HomeData />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="general">
              <GeneralInfo />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="faq">
              <Faq />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="about">
              <AboutUs />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="review">
              <Review />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="feature">
              <Feature />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="howitwork">
              <HowItWork />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="partner">
              <Partner />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="partner-feature">
              <PartnerFeature />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="partner-category">
              <PartnerCategory />
            </CTabPanel>
            <CTabPanel className="p-3" itemKey="general-setting">
              <GeneralSetting />
            </CTabPanel>
          </CTabContent>
        </CTabs>
      </div>

    </div>
  )
}

export default AllInOne
