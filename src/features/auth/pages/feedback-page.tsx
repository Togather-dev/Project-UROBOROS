import { AppText } from "@/components/common/AppText"
import { Button } from "@/components/ui/button"
import { Icon } from "@iconify/react"
import { useNavigate } from "react-router-dom"

import FeedbackForm from "@/features/auth/components/feedback-form"

export default function FeedbackPage() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-y-6 p-6">
      {/* Back Button */}
      <div>
        <Button variant="outline" onClick={() => navigate("/")}>
          <Icon icon="mingcute:arrow-left-line" />
          Go Back
        </Button>
      </div>
      {/* App Header */}
      <div>
        <AppText variant="title">Share Your Feedback</AppText>
        <AppText variant="description">
          Help us improve the system by sharing your suggestions
        </AppText>
      </div>
      <FeedbackForm />
    </div>
  )
}
