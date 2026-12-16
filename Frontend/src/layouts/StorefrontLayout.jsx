import { Outlet } from 'react-router-dom';
import StorefrontHeader from '../components/layout/StorefrontHeader';
import MobileTabBar from '../components/layout/MobileTabBar';
import Footer from '../components/layout/Footer';

export default function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
