export type UserRole =
  | "admin"
  | "coordinator"
  | "volunteer"
  | "parishioner"

export type User = {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
  mobile_number: string | null
  role: UserRole
}
