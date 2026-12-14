import { createBrowserRouter, Navigate } from "react-router-dom"

import LandingPage from "@/features/landing/pages/landing-page"
import ProtectedPage from "@/components/protected-page"
import GuestPage from "@/components/guest-page"
import MainLayout from "@/components/layout/main-layout"
import AnnouncementsPage from "@/features/announcements/pages/announcements-page"
import DashboardPage from "@/features/dashboard/pages/dashboard-page"
import ConfigurationPage from "@/features/configuration/pages/configuration-page"
import UserPermissionsPage from "@/features/configuration/pages/user-permissions-page"
import MinistriesPage from "@/features/ministries/pages/ministries-page"
import AnswerFormPage from "@/features/ministries/forms/pages/answer-form-page"
import FormBuilderPage from "@/features/ministries/forms/pages/form-builder-page"
import FormResponsesPage from "@/features/ministries/forms/pages/form-responses-page"
import NotFoundPage from "@/components/not-found-page"
import VerifyEmailPage from "@/features/auth/pages/verify-email-page"
import FeedbackPage from "@/features/auth/pages/feedback-page"
import FeedbackInboxPage from "@/features/feedbacks/pages/feedback-inbox-page"
import MySubmissionsPage from "@/features/feedbacks/pages/my-submissions-page"
import ProfilePage from "@/features/profile/pages/profile-page"
import FamilyPage from "@/features/profile/pages/family-page"
import EventsPage from "@/features/events/pages/events-page"
import EventFormPage from "@/features/events/pages/event-form-page"
import SeriesEditPage from "@/features/events/pages/series-edit-page"
import ScheduleRedirect from "@/features/events/pages/schedule-redirect"

export const router = createBrowserRouter([
  {
    path: "/verify-email",
    element: <VerifyEmailPage />,
  },
  {
    path: "/feedback",
    element: <FeedbackPage />,
  },
  {
    element: <GuestPage />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
      },
    ],
  },
  {
    element: <ProtectedPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            // Leaders only; everyone else is sent on to Announcements.
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/announcements",
            element: <AnnouncementsPage />,
          },
          {
            path: "/ministries",
            element: <MinistriesPage />,
          },
          {
            path: "/ministries/:ministryId/forms/new",
            element: <FormBuilderPage />,
          },
          {
            path: "/ministries/:ministryId/forms/:formId/edit",
            element: <FormBuilderPage />,
          },
          {
            path: "/ministries/:ministryId/forms/:formId/responses",
            element: <FormResponsesPage />,
          },
          {
            path: "/ministries/:ministryId/forms/:formId",
            element: <AnswerFormPage />,
          },
          {
            path: "/events",
            element: <EventsPage />,
          },
          {
            path: "/events/new",
            element: <EventFormPage />,
          },
          {
            path: "/events/:eventId/edit",
            element: <EventFormPage />,
          },
          {
            path: "/events/series/:seriesId/edit",
            element: <SeriesEditPage />,
          },
          {
            // The old Staging "Scheduler" merged into Events.
            path: "/schedule",
            element: <ScheduleRedirect />,
          },
          {
            path: "/configuration",
            element: <ConfigurationPage />,
          },
          {
            path: "/configuration/users/:userId",
            element: <UserPermissionsPage />,
          },
          {
            // Requests moved into the Configuration Center.
            path: "/requests",
            element: <Navigate to="/configuration" replace />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
          {
            path: "/profile/family",
            element: <FamilyPage />,
          },
          {
            path: "/profile/submissions",
            element: <MySubmissionsPage />,
          },
          {
            path: "/profile/feedback-inbox",
            element: <FeedbackInboxPage />,
          },
          {
            // Feedback moved under Profile, as in v2.
            path: "/feedbacks",
            element: <Navigate to="/profile/feedback-inbox" replace />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
])
