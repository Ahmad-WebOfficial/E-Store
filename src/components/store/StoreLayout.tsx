import React from 'react';
import { Outlet } from 'react-router-dom';
import { UserHeader } from './UserHeader';
import { UserFooter } from './UserFooter';
import { CartDrawer } from './CartDrawer';

export const StoreLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#17251C]">
      <UserHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <UserFooter />
      <CartDrawer />
    </div>
  );
};
