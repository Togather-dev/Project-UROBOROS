import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { AppDialog } from "@/components/common/AppDialog"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/loginSchema"
import { PasswordInput } from "@/components/common/PasswordInput"
import { useLogin } from "@/features/auth/hooks/use-login"
import { Separator } from "@/components/ui/separator"
import { Icon } from "@iconify/react"
import { useGoogle } from "@/features/auth/hooks/use-google"
import { useMicrosoft } from "@/features/auth/hooks/use-microsoft"

export default function LoginDialog() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { mutate: login, isPending: isLoggingIn } = useLogin()
  const { mutate: signInWithGoogle, isPending: isSigningInWithGoogle } =
    useGoogle()
  const { mutate: signInWithMicrosoft, isPending: isSigningInWithMicrosoft } =
    useMicrosoft()

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onSubmit",
  })

  const onSubmit = (data: LoginInput) => {
    login(data, {
      onSuccess: () => {
        setOpen(false)
        form.reset()
        navigate("/dashboard")
      },
      onError: (error) => {
        form.setError("root", { message: error.message })
      },
    })
  }

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)
    if (!nextOpen) {
      form.reset()
    }
  }

  return (
    <AppDialog
      title="Login to your account"
      description="Enter your account information to access your dashboard."
      showFooterCloseButton={false}
      open={open}
      onOpenChange={handleOpenChange}
      trigger={<Button>Login</Button>}
    >
      <form id="login-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-form-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="login-form-email"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter your email"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-form-password">Password</FieldLabel>
                <PasswordInput
                  {...field}
                  id="login-form-password"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter your password"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          {form.formState.errors.root && (
            <FieldError errors={[form.formState.errors.root]} />
          )}
        </FieldGroup>
      </form>
      <Button
        type="submit"
        form="login-form"
        className="w-full"
        disabled={isLoggingIn}
      >
        {isLoggingIn ? "Logging in..." : "Login"}
      </Button>
      {/* Or */}
      <div className="flex items-center gap-x-2 text-xs">
        <Separator className="flex-1" />
        <span>or</span>
        <Separator className="flex-1" />
      </div>

      <Button
        variant="outline"
        onClick={() => signInWithGoogle()}
        disabled={isSigningInWithGoogle}
      >
        <Icon icon="material-icon-theme:google" className="size-5" />
        Continue with Google
      </Button>
      <Button
        variant="outline"
        onClick={() => signInWithMicrosoft()}
        disabled={isSigningInWithMicrosoft}
      >
        <Icon icon="thesvg-color:microsoft" />
        Continue with Microsoft
      </Button>
    </AppDialog>
  )
}
