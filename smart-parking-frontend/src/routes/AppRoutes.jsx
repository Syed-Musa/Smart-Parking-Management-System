import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleRoute } from "@/routes/RoleRoute";
import { PublicLayout } from "@/layouts/PublicLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { ROLES } from "@/utils/constants";

import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";

import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { ParkingSlotsPage } from "@/pages/admin/ParkingSlotsPage";
import { BookingsPage } from "@/pages/admin/BookingsPage";
import { TicketScannerPage } from "@/pages/admin/TicketScannerPage";
import { AnalyticsPage } from "@/pages/admin/AnalyticsPage";

import { MyVehiclesPage } from "@/pages/user/MyVehiclesPage";
import { MyTicketsPage } from "@/pages/user/MyTicketsPage";
import { BookAndPayPage } from "@/pages/user/BookAndPayPage";
import { ParkingHistoryPage } from "@/pages/user/ParkingHistoryPage";
import { ReserveSlot } from "@/pages/user/ReserveSlot";
import { Reservations } from "@/pages/user/Reservations";

function HomeRedirect() {
  return <LandingPage />;
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomeRedirect />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="admin"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <Navigate to="/admin/dashboard" replace />
              </RoleRoute>
            }
          />
          <Route
            path="admin/dashboard"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <AdminDashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="admin/slots"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <ParkingSlotsPage />
              </RoleRoute>
            }
          />
          <Route
            path="admin/bookings"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <BookingsPage />
              </RoleRoute>
            }
          />
          <Route
            path="admin/scanner"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <TicketScannerPage />
              </RoleRoute>
            }
          />
          <Route
            path="admin/analytics"
            element={
              <RoleRoute allowedRoles={[ROLES.ADMIN]}>
                <AnalyticsPage />
              </RoleRoute>
            }
          />

          <Route
            path="user"
            element={
              <RoleRoute allowedRoles={[ROLES.USER, ROLES.ADMIN]}>
                <Navigate to="/user/vehicles" replace />
              </RoleRoute>
            }
          />
          <Route
            path="user/vehicles"
            element={
              <RoleRoute allowedRoles={[ROLES.USER, ROLES.ADMIN]}>
                <MyVehiclesPage />
              </RoleRoute>
            }
          />
          <Route
            path="user/tickets"
            element={
              <RoleRoute allowedRoles={[ROLES.USER, ROLES.ADMIN]}>
                <MyTicketsPage />
              </RoleRoute>
            }
          />
          <Route
            path="user/book"
            element={
              <RoleRoute allowedRoles={[ROLES.USER]}>
                <BookAndPayPage />
              </RoleRoute>
            }
          />
          <Route
            path="user/reserve"
            element={
              <RoleRoute allowedRoles={[ROLES.USER]}>
                <ReserveSlot />
              </RoleRoute>
            }
          />
          <Route
            path="user/reservations"
            element={
              <RoleRoute allowedRoles={[ROLES.USER]}>
                <Reservations />
              </RoleRoute>
            }
          />
          <Route
            path="user/history"
            element={
              <RoleRoute allowedRoles={[ROLES.USER, ROLES.ADMIN]}>
                <ParkingHistoryPage />
              </RoleRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
