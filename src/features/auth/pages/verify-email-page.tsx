import { useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { MailCheckIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { toast } from "@/components/ui/toast"
import { useResendSignUpOtp } from "@/features/auth/hooks/use-resend-signup-otp"
import { useVerifySignUpOtp } from "@/features/auth/hooks/use-verify-signup-otp"
import {
  verifyEmailSchema,
  type VerifyEmailInput,
} from "@/features/auth/schemas/verifyEmailSchema"
import {
  clearPendingSignup,
  getPendingSignup,
  getRemainingResendSeconds,
  savePendingSignup,
} from "@/features/auth/utils/pending-signup"

const OTP_LENGTH = 6
const OTP_SLOTS = [0, 1, 2, 3, 4, 5]

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const redirected = useRef(false)
  const [pendingSignup] = useState(getPendingSignup)
  const [sentAt, setSentAt] = useState(
    () => pendingSignup?.sentAt ?? Date.now()
  )
  const [secondsLeft, setSecondsLeft] = useState(() =>
    pendingSignup ? getRemainingResendSeconds(pendingSignup.sentAt) : 0
  )
  const { mutate: verifyOtp, isPending: isVerifying } = useVerifySignUpOtp()
  const { mutate: resendOtp, isPending: isResending } = useResendSignUpOtp()

  const form = useForm<VerifyEmailInput>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      token: "",
    },
    mode: "onSubmit",
  })

  useEffect(() => {
    if (pendingSignup || redirected.current) return

    redirected.current = true
    toast.add({
      title: "No verification request found",
      description: "Create a profile to request a code.",
      type: "info",
    })
    navigate("/", { replace: true })
  }, [navigate, pendingSignup])

  useEffect(() => {
    if (!pendingSignup) return

    const countdown = window.setInterval(() => {
      setSecondsLeft(getRemainingResendSeconds(sentAt))
    }, 1000)

    return () => window.clearInterval(countdown)
  }, [pendingSignup, sentAt])

  if (!pendingSignup) return null

  const onSubmit = ({ token }: VerifyEmailInput) => {
    verifyOtp(
      { email: pendingSignup.email, token },
      {
        onSuccess: () => {
          clearPendingSignup()
          toast.add({
            title: "Registration successful",
            description: "Your account is ready.",
            type: "success",
          })
          navigate("/announcements", { replace: true })
        },
      }
    )
  }

  const handleResend = () => {
    resendOtp(pendingSignup.email, {
      onSuccess: () => {
        const nextSentAt = Date.now()

        savePendingSignup({
          email: pendingSignup.email,
          sentAt: nextSentAt,
        })
        setSentAt(nextSentAt)
        setSecondsLeft(getRemainingResendSeconds(nextSentAt))
        form.reset()
        toast.add({
          title: "Verification code resent",
          description: "Check your email.",
          type: "success",
        })
      },
    })
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F6F0ED] p-4">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailCheckIcon className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">Verify your email</CardTitle>
          <CardDescription>
            Enter the code sent to{" "}
            <span className="font-medium break-all text-foreground">
              {pendingSignup.email}
            </span>
            .
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            className="flex flex-col gap-6"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <Controller
              name="token"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="items-center"
                >
                  <FieldLabel
                    htmlFor="email-verification-code"
                    className="sr-only"
                  >
                    Verification code
                  </FieldLabel>
                  <InputOTP
                    {...field}
                    id="email-verification-code"
                    containerClassName="justify-center"
                    maxLength={OTP_LENGTH}
                    pattern={REGEXP_ONLY_DIGITS}
                    disabled={isVerifying}
                    autoComplete="one-time-code"
                    aria-invalid={fieldState.invalid}
                  >
                    <InputOTPGroup>
                      {OTP_SLOTS.map((index) => (
                        <InputOTPSlot
                          key={index}
                          index={index}
                          className="size-11 text-base"
                          aria-invalid={fieldState.invalid}
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  {fieldState.invalid && (
                    <FieldError
                      className="justify-center text-center"
                      errors={[fieldState.error]}
                    />
                  )}
                </Field>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={!form.formState.isValid || isVerifying}
            >
              {isVerifying ? "Verifying..." : "Verify email"}
            </Button>

            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
              <span>Didn&apos;t receive the code?</span>
              <Button
                type="button"
                variant="link"
                className="h-auto px-1"
                disabled={secondsLeft > 0 || isResending}
                onClick={handleResend}
              >
                {isResending
                  ? "Sending..."
                  : secondsLeft > 0
                    ? `Resend in ${secondsLeft}s`
                    : "Resend code"}
              </Button>
            </div>

            <Button type="button" variant="ghost" onClick={() => navigate("/")}>
              Return home
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
