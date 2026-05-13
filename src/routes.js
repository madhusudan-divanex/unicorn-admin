import React from 'react'
import userInfo from './views/manual/userInfo'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
const Typography = React.lazy(() => import('./views/theme/typography/Typography'))



// Buttons
const Buttons = React.lazy(() => import('./views/buttons/buttons/Buttons'))
const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))

//Forms
const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
const Range = React.lazy(() => import('./views/forms/range/Range'))
const Select = React.lazy(() => import('./views/forms/select/Select'))
const Validation = React.lazy(() => import('./views/forms/validation/Validation'))

const Charts = React.lazy(() => import('./views/charts/Charts'))


// Icons
const CoreUIIcons = React.lazy(() => import('./views/icons/coreui-icons/CoreUIIcons'))
const Flags = React.lazy(() => import('./views/icons/flags/Flags'))
const Brands = React.lazy(() => import('./views/icons/brands/Brands'))

// Notifications
const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))

// MY PAGES
// Manual Pages
const frontend = React.lazy(() => import('./views/frontend/Frontend'))
const BlogList = React.lazy(() => import('./views/frontend/BlogList'))
const BlogForm = React.lazy(() => import('./views/frontend/BlogForm'))
const userView = React.lazy(() => import('./views/manual/userInfo'))
const Plan = React.lazy(() => import('./views/manual/Plan'))
const PlanInfo = React.lazy(() => import('./views/manual/PlanInfo'))

const UserList = React.lazy(() => import('./views/manual/UserList'))
const Kyc = React.lazy(() => import('./views/manual/Kyc'))
const PromoCode = React.lazy(() => import('./views/manual/PromoCode'))
const AuditLog = React.lazy(() => import('./views/manual/AuditLog'))
const AddUser = React.lazy(() => import('./views/manual/AddUser'))
const Tournament = React.lazy(() => import('./views/manual/Tournament'))
const Notification = React.lazy(() => import('./views/manual/Notification'))
const CreatePromocode = React.lazy(() => import('./views/manual/CreatePromocode'))

const Cms = React.lazy(() => import('./views/manual/Cms'))
const Admin = React.lazy(() => import('./views/manual/Admin'))
const AllInOneBinary = React.lazy(() => import('./views/Binary Trading/AllInOneBinary'))
const WithdrawTerm = React.lazy(() => import('./views/manual/WithdrawTerm'))
const Transaction = React.lazy(() => import('./views/manual/Transaction'))
const LeaderBoard = React.lazy(() => import('./views/manual/LeaderBoard'))
const Withdraw = React.lazy(() => import('./views/manual/Withdraw'))
const Trade = React.lazy(() => import('./views/manual/Trade'))
const Order = React.lazy(() => import('./views/manual/Order'))
const LiveTrade = React.lazy(() => import('./views/manual/LiveTrade'))
const Contact = React.lazy(() => import('./views/manual/Contact'))
const Market = React.lazy(() => import('./views/manual/Market'))
const Help = React.lazy(() => import('./views/manual/Help'))
const Invoice = React.lazy(() => import('./views/manual/Invoice'))
const StaffList = React.lazy(() => import('./views/manual/StaffList'))
const Conversation = React.lazy(() => import('./views/manual/Conversation'));
const AddStaff = React.lazy(() => import('./views/manual/StaffData'))
const routes = [
  { path: '/home', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/frontend', name: 'Binary Website data', element: AllInOneBinary },
  { path: '/blog-list', name: 'Blog List', element: BlogList },
  { path: '/blog-data', name: 'Blog Data', element: BlogForm },
  { path: '/admin', name: 'Admin profile', element: Admin },
  { path: '/user-list', name: 'User List', element: UserList },
  { path: '/kyc', name: 'Kyc', element: Kyc },
  { path: '/user-info/:id', name: 'User info', element: userView },
  { path: '/plan', name: 'Plan', element: Plan },
  { path: '/cms', name: 'Cms', element: Cms },
  { path: '/plan-info', name: 'Plan Detail', element: PlanInfo },
  { path: '/create-user', name: 'Create User', element: AddUser },
  { path: '/tournament', name: 'Tournament', element: Tournament },
  { path: '/withdraw-term', name: 'Withdraw Term', element: WithdrawTerm },
  { path: '/withdraw', name: 'Withdraw', element: Withdraw },
  { path: '/transaction', name: 'Transactions', element: Transaction },
  { path: '/leaderboard', name: 'Leaderboard', element: LeaderBoard },
  { path: '/create-promo', name: 'Create Promo ', element: CreatePromocode },
  { path: '/promo-code', name: 'Promo Code', element: PromoCode },
  { path: '/notification', name: 'Notification', element: Notification },
  { path: '/trade', name: 'Trade', element: Trade },
  { path: '/order', name: 'Order', element: Order },
  { path: '/live-trade', name: 'Live Trade', element: LiveTrade },
  { path: '/support', name: 'Support', element: Help },
  { path: '/contact', name: 'Contact', element: Contact },
  { path: '/market', name: 'Market', element: Market },
  { path: '/invoice', name: 'Invoice', element: Invoice },
  { path: '/audit-log', name: 'Audit Logs', element: AuditLog },
  { path: '/staff-list', name: 'Staff List', element: StaffList },
  { path: '/staff-data', name: 'Staff Data', element: AddStaff },
  { path: '/conversation', name: 'Conversation', element: Conversation },



]

export default routes
