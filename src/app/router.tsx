import { createBrowserRouter, Navigate } from "react-router-dom"

import LandingPage from "@/features/landing/pages/landing-page"
import ProtectedPage from "@/components/protected-page"
import GuestPage from "@/components/guest-page"
import MainLayout from "@/components/layout/main-layout"
import AnnouncementsPage from "@/features/announcements/pages/announcements-page"
import ConfigurationPage from "@/features/configuration/pages/configuration-page"
import MinistriesPage from "@/features/ministries/pages/ministries-page"
import AnswerFormPage from "@/features/ministries/forms/pages/answer-form-page"
import FormBuilderPage from "@/features/ministries/forms/pages/form-builder-page"
import FormResponsesPage from "@/features/ministries/forms/pages/form-responses-page"
import NotFoundPage from "@/components/not-found-page"
import VerifyEmailPage from "@/features/auth/pages/verify-email-page"
import FeedbackPage from "@/features/auth/pages/feedback-page"
import FeedbacksPage from "@/features/feedbacks/pages/feedbacks-page"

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
            element: <div>Events</div>,
          },
          {
            path: "/configuration",
            element: <ConfigurationPage />,
          },
          {
            // Requests moved into the Configuration Center.
            path: "/requests",
            element: <Navigate to="/configuration" replace />,
          },
          {
            path: "/feedbacks",
            element: <FeedbacksPage />,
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
