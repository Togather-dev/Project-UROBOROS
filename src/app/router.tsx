import { createBrowserRouter } from "react-router-dom"

import LandingPage from "@/features/landing/pages/landing-page"
import ProtectedPage from "@/components/protected-page"
import GuestPage from "@/components/guest-page"
import MainLayout from "@/components/layout/main-layout"
import AnnouncementsPage from "@/features/announcements/pages/announcements-page"
import RequestsPage from "@/features/requests/page/requests-page"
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
            element: <div>Ministries</div>,
          },
          {
            path: "/events",
            element: <div>Events</div>,
          },
          {
            path: "/requests",
            element: <RequestsPage />,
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
