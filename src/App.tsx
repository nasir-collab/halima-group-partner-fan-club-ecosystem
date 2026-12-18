import { EcosystemProvider, useEcosystem } from './context/EcosystemContext';
import { AppShell } from './components/ui/AppShell';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HalimaSplashScreen } from './components/HalimaSplashScreen';
import { DistributorOnboarding } from './components/distributor/DistributorOnboarding';
import { DistributorTracking } from './components/distributor/DistributorTracking';
import { DistributorPortal } from './components/distributor/DistributorPortal';
import { RetailerOnboarding } from './components/retailer/RetailerOnboarding';
import { RetailerPortal } from './components/retailer/RetailerPortal';
import { FanClubPortal, FanClubRegistration } from './components/fanclub/FanClubModule';
import { SalesRepModule } from './components/sales/SalesRepModule';
import { ManagementDashboard } from './components/admin/ManagementDashboard';
import { PartnerLogin } from './components/PartnerLogin';
import { NotificationCenter } from './components/NotificationCenter';

function RouteRenderer() {
  const { route } = useEcosystem();

  switch (route) {
    case 'channel_splash':
      return <HalimaSplashScreen />;
    case 'welcome':
      return <WelcomeScreen />;
    case 'distributor_apply':
      return <DistributorOnboarding />;
    case 'distributor_track':
      return <DistributorTracking />;
    case 'distributor_portal':
      return <DistributorPortal />;
    case 'retailer_apply':
      return <RetailerOnboarding />;
    case 'retailer_portal':
      return <RetailerPortal />;
    case 'fanclub_join':
      return <FanClubRegistration />;
    case 'fanclub_portal':
      return <FanClubPortal />;
    case 'sales_portal':
      return <SalesRepModule />;
    case 'admin_portal':
      return <ManagementDashboard />;
    case 'partner_login':
      return <PartnerLogin />;
    case 'notifications':
      return <NotificationCenter />;
    default:
      return <WelcomeScreen />;
  }
}

export default function App() {
  return (
    <EcosystemProvider>
      <AppShell>
        <RouteRenderer />
      </AppShell>
    </EcosystemProvider>
  );
}
