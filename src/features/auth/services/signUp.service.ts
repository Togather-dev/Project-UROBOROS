import type { CreateProfileInput } from "@/features/auth/schemas/createProfileSchema"
import { supabase } from "@/lib/supabase"

export async function signUp({
  email,
  password,
  firstName,
  lastName,
  mobileNumber,
}: CreateProfileInput) {
  const { error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        mobile_number: mobileNumber.trim(),
      },
    },
  })
  if (error) throw error
}

export async function verifySignUpOtp(email: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: "signup",
  })

  if (error) throw error

  const { error: initializeUserError } = await supabase.rpc("initialize_user")

  if (initializeUserError) throw initializeUserError

  return data
}

export async function resendSignUpOtp(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
  })

  if (error) throw error
}
