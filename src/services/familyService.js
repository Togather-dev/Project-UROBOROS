import { supabase } from "./supabaseClient";
import { updateProfileFields } from "./profileService";

// Check for duplicate names of all family members
export const checkDuplicatedFamilyMember = async (familyId, firstName) => {
  try {
    // Ensure firstName is a valid string
    if (!firstName || typeof firstName !== "string") {
      throw new Error("Invalid first name provided.");
    }

    // Query parents and children tables for duplicate names
    const { data: parentsData, error: parentsError } = await supabase
      .from("parents")
      .select("first_name")
      .eq("family_id", familyId)
      .eq("first_name", firstName.trim());

    const { data: childrenData, error: childrenError } = await supabase
      .from("children")
      .select("first_name")
      .eq("family_id", familyId)
      .eq("first_name", firstName.trim());

    // Handle errors
    if (parentsError) throw new Error(parentsError.message);
    if (childrenError) throw new Error(childrenError.message);

    // Check if the name exists in either table
    const isDuplicate =
      (parentsData && parentsData.length > 0) ||
      (childrenData && childrenData.length > 0);

    return isDuplicate;
  } catch (error) {
    console.error("Error checking for duplicate family member:", error);
    return false;
  }
};

export const addParent = async (parentsData, familyId) => {
  try {
    const { data, error } = await supabase
      .from("parents")
      .upsert(
        parentsData.map((parent) => ({
          family_id: familyId,
          first_name: parent.firstName,
          last_name: parent.lastName,
          mobile_number: parent.contactNumber,
        }))
      )
      .select();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Error adding parent:", error);
    return { success: false, error: error.message };
  }
};

export const addChild = async (childrenData, familyId) => {
  try {
    const { data, error } = await supabase
      .from("children")
      .upsert(
        childrenData.map((child) => ({
          family_id: familyId,
          first_name: child.firstName,
          last_name: child.lastName,
        }))
      )
      .select();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Error adding child:", error);
    return { success: false, error: error.message };
  }
};

// Function to add family members (parents and children)
export const addFamilyMembers = async (familyData) => {
  try {
    // Begin a transaction or use upsert to ensure data integrity
    const { parents, children, familyId } = familyData;
    let parentData;
    let childData;

    if (parents.length > 0) {
      parentData = await addParent(parents, familyId);
    }
    if (children.length > 0) {
      childData = await addChild(children, familyId);
    }

    return { success: true, parentData, childData };
  } catch (error) {
    console.error("Error adding family members:", error);
    return { success: false, error: error.message };
  }
};

// Get family id
export const getFamilyId = async (userId) => {
  try {
    // Fetch family group where the user is the primary user
    const { error: primaryError } = await supabase
      .from("family_group")
      .select("id")
      .eq("user_id", userId);

    if (primaryError) {
      throw new Error(primaryError.message);
    }

    // If no primary family group found, check if the user is a co-parent
    const { data: coParentFamily, error: coParentError } = await supabase
      .from("parents")
      .select("family_id")
      .eq("parishioner_id", userId);

    if (coParentError) {
      throw new Error(coParentError.message);
    }

    if (!coParentFamily || coParentFamily.length === 0) {
      throw new Error("No family group found for the given user ID");
    }

    if (coParentFamily.length > 1) {
      throw new Error("Multiple family groups found for the given user ID");
    }

    return { id: coParentFamily[0].family_id };
  } catch (error) {
    console.error("Error fetching family id", error);
    return { success: false, error: error.message };
  }
};

// Fetch parents/guardian
export const getGuardian = async (familyId) => {
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
      throw new Error(userError.message);
    }

    if (!userData || !userData.user) {
      throw new Error("User not logged in or session expired");
    }

    const loggedInUserId = userData.user.id;

    // Fetch the logged-in user first
    const { data: loggedInUser, error: loggedInUserError } = await supabase
      .from("parents")
      .select(
        "id,first_name, last_name, mobile_number,family_id, parishioner_id"
      )
      .eq("family_id", familyId)
      .eq("parishioner_id", loggedInUserId)
      .single();

    if (loggedInUserError) {
      throw new Error(loggedInUserError.message);
    }

    // Fetch the rest of the parents excluding the logged-in user
    const { data: otherParents, error: otherParentsError } = await supabase
      .from("parents")
      .select(
        "id,first_name, last_name, mobile_number,family_id, parishioner_id"
      )
      .eq("family_id", familyId)
      .or(`parishioner_id.neq.${loggedInUserId},parishioner_id.is.null`);

    if (otherParentsError) {
      throw new Error(otherParentsError.message);
    }

    // Combine the results, ensuring the logged-in user is first
    const parents = [loggedInUser, ...otherParents];

    return parents;
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const fetchParents = async (familyId) => {
  const { data, error } = await supabase
    .from("parents")
    .select("id,first_name, last_name, mobile_number,family_id")
    .eq("family_id", familyId);
  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// Fetchchildren
export const getChildren = async (familyId) => {
  try {
    const { data, error } = await supabase
      .from("children")
      .select("id,first_name, last_name,family_id")
      .eq("family_id", familyId); // Equal to family group

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Error fetching user id", error);
    return { success: false, error: error.message };
  }
};

// Edit parent
export const updateParent = async (parentId, data, parentUserId) => {
  if (!data) {
    throw new Error("Data is undefined");
  }

  const { firstName, lastName, contactNumber } = data;

  if (!firstName || !lastName || !contactNumber) {
    throw new Error("First name or last name is missing");
  }

  const { data: updatedParent, error } = await supabase
    .from("parents")
    .update({
      first_name: firstName,
      last_name: lastName,
      mobile_number: contactNumber,
    })
    .eq("id", parentId)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(error.message); // Throw an error to be caught by the mutation
  }

  // An update blocked by row-level security returns no error, just no row
  if (!updatedParent) {
    throw new Error(
      "This record could not be updated. You may not have permission to edit it."
    );
  }
  // Update user details in the 'users' table if userId is provided
  if (parentUserId) {
    const { error: userError } = await supabase
      .from("users")
      .update({
        first_name: firstName,
        last_name: lastName,
        mobile_number: contactNumber,
      })
      .eq("id", parentUserId);

    if (userError) {
      throw new Error(`Error updating user: ${userError.message}`);
    }

    await updateProfileFields(parentUserId, {
      first_name: firstName,
      last_name: lastName,
      mobile_number: contactNumber,
    });
  }

  return updatedParent; // Return the updated child data
};

const deleteAuthUser = async (userId) => {
  await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/admin/users/${userId}`,
    {
      method: "DELETE",
      headers: {
        apikey: import.meta.env.VITE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SERVICE_ROLE_KEY}`,
      },
    }
  );
};

// Delete parent
export const deleteParent = async (parentId) => {
  try {
    // Fetch the parishioner_id from the parents table
    const { data: parentData, error: fetchError } = await supabase
      .from("parents")
      .select("parishioner_id")
      .eq("id", parentId)
      .single();

    if (fetchError) {
      throw new Error(fetchError.message); // Handle error from Supabase
    }

    const parishionerId = parentData.parishioner_id;

    // Delete the parent from the parents table
    const { data: deletedParent, error: deleteParentError } = await supabase
      .from("parents")
      .delete()
      .eq("id", parentId)
      .select()
      .single();

    if (deleteParentError) {
      throw new Error(deleteParentError.message); // Handle error from Supabase
    }

    // If parishioner_id is not null, delete the user from the users table and Supabase authentication
    if (parishionerId) {
      const { error: deleteUserError } = await supabase
        .from("users")
        .delete()
        .eq("id", parishionerId);

      if (deleteUserError) {
        throw new Error(deleteUserError.message);
      }

      deleteAuthUser(parishionerId);
    }

    return deletedParent; // Return the deleted parent data if successful
  } catch (error) {
    throw new Error(`Error deleting parent: ${error.message}`);
  }
};

// Edit Children
export const updateChild = async (childId, data) => {
  if (!data) {
    throw new Error("Data is undefined");
  }

  const { firstName, lastName } = data;

  if (!firstName || !lastName) {
    throw new Error("First name or last name is missing");
  }

  const { data: updatedChild, error } = await supabase
    .from("children")
    .update({ first_name: firstName, last_name: lastName })
    .eq("id", childId)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(error.message); // Throw an error to be caught by the mutation
  }

  // An update blocked by row-level security returns no error, just no row
  if (!updatedChild) {
    throw new Error(
      "This record could not be updated. You may not have permission to edit it."
    );
  }

  return updatedChild; // Return the updated child data
};

// Delete child
export const deleteChild = async (childId) => {
  const { data, error } = await supabase
    .from("children")
    .delete()
    .eq("id", childId)
    .select()
    .single(); // Specify the child ID to delete

  if (error) {
    throw new Error(error.message); // Handle error from Supabase
  }

  return data; // Return the deleted data if successful
};

/**
 * The family directory: one page of families with their parents and children.
 * Uses `get_family_members`, the same RPC as the mobile app's Families screen.
 * It requires `administration.view_families`, covers the caller's data scope,
 * and searches member names on the server (a matching child still returns the
 * whole family).
 * @param {{page: number, pageSize: number, search?: string}} params - `page` is 1-based.
 * @returns {Promise<{data: Array<{family_id: string, member_count: number, members: Array<{id: string, type: "Parent"|"Child", first_name: string, last_name: string, mobile_number: string|null}>}>, has_next_page: boolean, page: number}>}
 */
export const fetchFamilies = async ({ page, pageSize, search }) => {
  const term = search?.trim();
  const { data, error } = await supabase.rpc("get_family_members", {
    p_page: page,
    p_page_size: pageSize,
    ...(term ? { p_search: term } : {}),
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const inviteFamilyMember = async (data, inviterId, inviterEmail) => {
  //Invoke the supabase edge function
  const { data: responseData, error } = await supabase.functions.invoke(
    "create-family-invitation",
    {
      body: {
        email: data.email,
        inviterId,
        inviterEmail,
      },
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (responseData?.error) {
    throw new Error(responseData.error);
  }

  return responseData;
};

export const acceptFamilyInvitation = async (token) => {
  const { data, error } = await supabase.functions.invoke(
    "accept-family-invitation",
    {
      body: { token },
    }
  );

  if (error) {
    throw new Error(error.message);
  }
  if (data?.error) {
    throw new Error(data.error);
  }
  return data;
};
