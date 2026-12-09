import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ParkingProvider } from './context/ParkingContext';
import { BookingProvider } from './context/BookingContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

const Home = lazy(() => import('./pages/Home'));
const Search = lazy(() => import('./pages/Search'));
const SlotMap = lazy(() => import('./pages/SlotMap'));
const Reservations = lazy(() => import('./pages/Reservations'));
const Insights = lazy(() => import('./pages/Insights'));
const Auth = lazy(() => import('./pages/Auth'));

const AdminLogin = lazy(() => import('./pages/admin/Login'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/Overview'));
const AdminBookings = lazy(() => import('./pages/admin/Bookings'));
const AdminFacilities = lazy(() => import('./pages/admin/Facilities'));
const AdminSlots = lazy(() => import('./pages/admin/Slots'));
const AdminLogs = lazy(() => import('./pages/admin/Logs'));

function PublicShell() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-moss">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-paper font-mono text-sm text-moss">
      Loading ParkEase...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ParkingProvider>
          <BookingProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<PublicShell />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/facility/:id" element={<SlotMap />} />
                  <Route path="/reservations" element={<Reservations />} />
                  <Route path="/insights" element={<Insights />} />
                  <Route path="/login" element={<Auth />} />
                  <Route path="/register" element={<Auth />} />
                </Route>

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="bookings" element={<AdminBookings />} />
                  <Route path="facilities" element={<AdminFacilities />} />
                  <Route path="slots" element={<AdminSlots />} />
                  <Route path="logs" element={<AdminLogs />} />
                </Route>
              </Routes>
            </Suspense>
          </BookingProvider>
        </ParkingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
