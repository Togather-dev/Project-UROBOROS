import axios from "axios";
import { supabase } from "./supabaseClient"; // Supabase client import
import { paginate } from "@/lib/utils";
import { getAuthToken } from "./emailService";
import { updateProfileFields } from "./profileService";

/**
 * This function will fetch for user information from the database.
 * @param {string} userId The user ID to fetch from the database.
 * @returns {Promise<object>} The user object fetched from the database.
 * @throws {Error} If an error occurs while fetching the user.
 */
const getUser = async (userId) => {
  try {
    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) throw error;

    return user;
  } catch (error) {
    console.error("Error fetching user:", error.message);
    throw error;
  }
};

// Fetch users by role
const getUsersByRole = async (role) => {
  try {
    const { data: users, error } = await supabase
      .from("users")
      .select("id, first_name,last_name, email, role") // Adjust columns as needed
      .eq("role", role); // Filter by role directly

    if (error) throw error;

    return users;
  } catch (error) {
    console.error("Error fetching users by role:", error.message);
    throw error;
  }
};

const getAllUsers = async () => {
  try {
    const { data: users, error } = await supabase
      .from("users")
      .select("id, first_name, last_name,email");

    if (error) throw error.message;
    return users;
  } catch (error) {
    console.error("Error fetching all users:", error.message);
    throw error;
  }
};

/**
 * Licenses by status, newest first. The status comes from the license row:
 * pending = token not used yet; active / inactive = token used, and
 * `is_active` is true / false (an admin can deactivate a used license).
 */
const getAllUserLicenses = async ({ status, page = 1, pageSize = 10 }) => {
  try {
    const eq =
      status === "pending"
        ? [{ column: "is_token_used", value: false }]
        : [
            { column: "is_token_used", value: true },
            { column: "is_active", value: status === "active" },
          ];

    const filters = { eq };

    const data = await paginate({
      key: "licenses",
      page,
      pageSize,
      filters,
      select:
        "id, license_code, is_token_used, is_active, users!inner(id, first_name, last_name, email)",
      order: [{ column: "created_at", ascending: false }],
    });

    return data;
  } catch (error) {
    console.error("Error fetching user licenses:", error.message);
    throw new Error(`Error fetching all user licenses: ${error.message}`);
  }
};

const assignNewLicense = async (data) => {
  const token = await getAuthToken();
  try {
    const { data: result } = await axios.post(
      `${import.meta.env.VITE_SPARKD_API_URL}/licenses/`,
      // `http://localhost:3000/licenses/`,
      {
        user_id: data.userId,
        license_code: data.licenseCode,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return {
      success: true,
      message: "License successfully sent",
      details: result,
    };
  } catch (error) {
    console.error("Error in assigning license:", error);
    throw new Error(
      error.response?.data?.message || "Failed to create license request"
    );
  }
};

const resendLicense = async (licenseId) => {
  const token = await getAuthToken();
  try {
    const { data: result } = await axios.post(
      `${import.meta.env.VITE_SPARKD_API_URL}/licenses/resend/`,
      // `http://localhost:3000/licenses/resend/`,
      { licenseId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return {
      success: true,
      message: "License successfully resent",
      details: result,
    };
  } catch (error) {
    console.error("Error in resending license:", error);
    throw new Error(
      error.response?.data?.message || "Failed to resend license request"
    );
  }
};

/** Marks a used license inactive. */
const deactivateLicense = async (licenseId) => {
  const { data: license, error } = await supabase
    .from("licenses")
    .update({ is_active: false })
    .eq("id", licenseId)
    .select()
    .single();

  if (error) {
    console.error("Deactivate license error:", error.message);
    throw new Error(`Error deactivating license: ${error.message}`);
  }

  return license;
};

const removeLicense = async (licenseId) => {
  const { data: license, error } = await supabase
    .from("licenses")
    .delete()
    .eq("id", licenseId)
    .select()
    .single();
  if (error) {
    console.error("Error removing license:", error.message);
    throw error;
  }
  return license;
};

const totalLicenses = async () => {
  const { count, error } = await supabase
    .from("licenses")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("Error fetching total licenses:", error.message);
    throw error;
  }

  return count;
};

const activeLicenses = async () => {
  const { count, error } = await supabase
    .from("licenses")
    .select("id", { count: "exact", head: true })
    .eq("is_token_used", true)
    .eq("is_active", true);

  if (error) {
    console.error("Error fetching active licenses:", error.message);
    throw error;
  }

  return count || 0;
};

const inactiveLicenses = async () => {
  const { count, error } = await supabase
    .from("licenses")
    .select("id", { count: "exact", head: true })
    .eq("is_token_used", true)
    .eq("is_active", false);

  if (error) {
    console.error("Error fetching inactive licenses:", error.message);
    throw error;
  }

  return count || 0;
};

/** Marks a license active again, updating its code when a new one is given. */
const activateLicense = async ({ licenseId, licenseCode }) => {
  const code = licenseCode?.trim();

  const { data: license, error } = await supabase
    .from("licenses")
    .update({ is_active: true, ...(code ? { license_code: code } : {}) })
    .eq("id", licenseId)
    .select()
    .single();

  if (error) {
    console.error("Activate license error:", error.message);
    throw new Error(`Error activating license: ${error.message}`);
  }

  return license;
};

const removeUser = async (id) => {
  try {
    const { data: user, error } = await supabase
      .from("users")
      .delete()
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return user;
  } catch (error) {
    console.error("Error removing user", error.message);
    throw error;
  }
};

const activateUser = async ({ id, payload }) => {
  try {
    const { data: user, error } = await supabase
      .from("users")
      .update({ is_confirmed: payload }) // Set the is_confirmed field to the boolean payload
      .eq("id", id) // Find the user by ID
      .select()
      .single(); // Ensure you update only one user

    if (error) throw error;

    return user;
  } catch (error) {
    console.error("Error updating user", error.message);
    throw error;
  }
};

const forgotPassword = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "https://portal.saintlaurence.org.uk/reset-password",
  });
  if (error) {
    console.error("Error sending reset password email:", error.message);
  }
};

const updatePassword = async ({ currentPassword, password }) => {
  try {
    // Get current user session
    const {
      data: { user },
      error: sessionError,
    } = await supabase.auth.getUser();

    if (sessionError) {
      throw new Error("Failed to get user session: ", sessionError.message);
    }
    // Ensure the user is logged in
    if (!user) {
      throw new Error("User is not logged in.");
    }
    // Verify the current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (signInError) {
      throw new Error("Current password is incorrect.");
    }

    // Update the password
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      throw new Error("Failed to update password: ", updateError.message);
    }
  } catch (error) {
    console.error("Error updating password:", error.message);
    throw error;
  }
};

const resetPassword = async ({ password }) => {
  const { error: updateError } = await supabase.auth.updateUser({
    password,
  });
  if (updateError) {
    throw updateError;
  }
};

const sendChangeEmailVerification = async (email) => {
  try {
    // 1. Check if email already exists in "users" table
    const { data, error: fetchError } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (data) {
      throw new Error("This email already exists. Please use another one.");
    }

    if (fetchError && fetchError.code !== "PGRST116") {
      // PGRST116 = No rows found, which is OK here
      throw new Error(fetchError.message);
    }

    // 2. Try to update the user email
    const { error: updateError } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: "https://portal.saintlaurence.org.uk/profile" }
    );

    if (updateError) {
      throw new Error(updateError.message);
    }
  } catch (error) {
    console.error("Error sending change email verification:", error.message);
    throw error;
  }
};

const updateEmail = async ({ user_id, email }) => {
  const { error: updateError } = await supabase
    .from("users")
    .update([{ email }])
    .eq("id", user_id);

  if (updateError) {
    throw new Error("Error updating email", updateError.message);
  }
};

const updateName = async ({ user_id, first_name, last_name }) => {
  const { error } = await supabase
    .from("users")
    .update({
      first_name,
      last_name,
    })
    .eq("id", user_id);

  if (error) {
    throw new Error("Error updating name!", error.message);
  }

  await updateProfileFields(user_id, { first_name, last_name });

  const { error: parentError } = await supabase
    .from("parents")
    .update({
      first_name,
      last_name,
    })
    .eq("parishioner_id", user_id);

  if (parentError) {
    throw new Error("Error pupdating parent name", error.message);
  }
};
const toggleEmailNotification = async ({ userId, isReceivingNotification }) => {
  const { error } = await supabase
    .from("users")
    .update({
      email_notifications_enabled: isReceivingNotification,
    })
    .eq("id", userId);

  if (error) {
    throw new Error("Error updating notification!", error.message);
  }
};

const loginWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
  });

  if (error) {
    throw new Error("Error logging in with Google:", error.message);
  }

  return data;
};

const loginWithMicrosoft = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "azure",
    options: {
      scopes: "email",
    },
  });

  if (error) {
    throw new Error("Error logging in with Microsoft:", error.message);
  }

  return data;
};

const completeOAuthRegistration = async ({
  firstName,
  lastName,
  contactNumber,
}) => {
  try {
    // Save the profile details on the auth user so initialize_user can use them
    const {
      data: { user },
      error: updateError,
    } = await supabase.auth.updateUser({
      data: {
        first_name: firstName,
        last_name: lastName,
        mobile_number: contactNumber.replace(/\s+/g, ""),
      },
    });

    if (updateError) throw updateError;

    // Create the user's profile, family group and parent record
    await supabase.rpc("initialize_user");

    return await getUser(user.id);
  } catch (error) {
    // Return a more specific error object instead of re-throwing
    throw new Error(`Registration failed: ${error.message}`);
  }
};

// Login Service
const loginService = async (credentials) => {
  try {
    const { error: loginError } = await supabase.auth.signInWithPassword(
      credentials
    );
    if (loginError) throw loginError;

    // Create or complete the user's profile from their sign-up details
    await supabase.rpc("initialize_user");

    // Fetch the full user data logic can be added here if needed in future
    // For now we just return true to indicate success or the user object
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error("Login failed:", error.message);
    throw error;
  }
};

// Logout Service
const logoutService = async () => {
  try {
    await supabase.auth.signOut();
  } catch (error) {
    console.error("Logout failed:", error.message);
    throw error;
  }
};

export {
  getUser,
  getUsersByRole,
  removeUser,
  updatePassword,
  activateUser,
  forgotPassword,
  sendChangeEmailVerification,
  updateEmail,
  updateName,
  resetPassword,
  toggleEmailNotification,
  getAllUsers,
  getAllUserLicenses,
  assignNewLicense,
  resendLicense,
  deactivateLicense,
  removeLicense,
  activateLicense,
  totalLicenses,
  activeLicenses,
  inactiveLicenses,
  loginWithGoogle,
  loginWithMicrosoft,
  completeOAuthRegistration,
  loginService,
  logoutService,
};


