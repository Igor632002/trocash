import { supabase } from "@/lib/supabase";

const WISH_IMAGE_BUCKET = "photos";
const WISH_IMAGE_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);
const MAX_WISH_IMAGE_SIZE = 5 * 1024 * 1024;

function getUserId(userOrId) {
  return typeof userOrId === "string" ? userOrId : userOrId?.id;
}

async function assertCurrentSession(userId, actionName) {
  const { data: sessionData } = await supabase.auth.getSession();
  const sessionUserId = sessionData?.session?.user?.id;

  if (!sessionUserId) {
    throw new Error("No active auth session (not signed in).");
  }

  if (userId && sessionUserId !== userId) {
    throw new Error(`Auth session user does not match owner_id for ${actionName} (please re-login).`);
  }

  return sessionUserId;
}

function normalizeExampleUrls(payload) {
  if (payload.example_urls == null && payload.exampleUrls == null) {
    return payload;
  }

  const rawUrls = payload.example_urls ?? payload.exampleUrls;
  const urls = Array.isArray(rawUrls) ? rawUrls : [rawUrls];

  payload.example_urls = urls.filter(Boolean);
  delete payload.exampleUrls;

  return payload;
}

function stripUndefinedFields(payload) {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
}

export async function fetchActiveWishes() {
  const { data, error } = await supabase
    .from("wishes")
    .select("*, profiles(display_name, area, email)")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchWishById(id) {
  if (!id) return null;

  const { data, error } = await supabase
    .from("wishes")
    .select("*, profiles(display_name, area, email)")
    .eq("id", id)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data || null;
}

export async function fetchWishesByOwner(ownerId) {
  if (!ownerId) return [];

  const { data, error } = await supabase
    .from("wishes")
    .select("*, profiles(display_name, area, email)")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function insertWish(form, userOrId) {
  const userId = getUserId(userOrId);
  if (!userId) throw new Error("Missing user id for insertWish");

  await assertCurrentSession(userId, "insertWish");

  const { imageFile, ...wishForm } = form;
  const payload = stripUndefinedFields(
    normalizeExampleUrls({
      owner_id: userId,
      ...wishForm,
      status: "active",
    })
  );

  delete payload.id;
  delete payload.ownerId;

  let uploadedImagePath = null;
  if (imageFile) {
    const extension = WISH_IMAGE_TYPES.get(imageFile.type);
    if (!extension) {
      throw new Error("Choose a JPEG, PNG, WebP, GIF, or AVIF image.");
    }
    if (imageFile.size > MAX_WISH_IMAGE_SIZE) {
      throw new Error("Wish images must be 5 MB or smaller.");
    }

    uploadedImagePath = `wishes/${userId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(WISH_IMAGE_BUCKET)
      .upload(uploadedImagePath, imageFile, {
        cacheControl: "3600",
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from(WISH_IMAGE_BUCKET)
      .getPublicUrl(uploadedImagePath);
    payload.image_url = publicUrlData.publicUrl;
  }

  const { data, error } = await supabase
    .from("wishes")
    .insert([payload])
    .select()
    .maybeSingle();

  if (error) {
    if (uploadedImagePath) {
      const { error: cleanupError } = await supabase.storage
        .from(WISH_IMAGE_BUCKET)
        .remove([uploadedImagePath]);
      if (cleanupError) {
        console.error("Failed to remove wish image after wish insert failed", cleanupError);
      }
    }
    console.error("insertWish failed", { payload, error });
    throw error;
  }

  return data || true;
}

export async function updateWish(wishId, updates, userOrId) {
  if (!wishId) throw new Error("Missing wish id for updateWish");

  const userId = getUserId(userOrId);
  if (!userId) throw new Error("Missing user id for updateWish");

  await assertCurrentSession(userId, "updateWish");

  const payload = stripUndefinedFields(
    normalizeExampleUrls({
      ...updates,
    })
  );

  delete payload.id;
  delete payload.owner_id;
  delete payload.ownerId;

  const { data, error } = await supabase
    .from("wishes")
    .update(payload)
    .eq("id", wishId)
    .eq("owner_id", userId)
    .select()
    .maybeSingle();

  if (error) {
    console.error("updateWish failed", { wishId, payload, error });
    throw error;
  }

  return data || true;
}

export async function deleteWish(wishId, userOrId) {
  if (!wishId) throw new Error("Missing wish id for deleteWish");

  const userId = getUserId(userOrId);
  if (!userId) throw new Error("Missing user id for deleteWish");

  await assertCurrentSession(userId, "deleteWish");

  const { data, error } = await supabase
    .from("wishes")
    .update({ status: "deleted" })
    .eq("id", wishId)
    .eq("owner_id", userId)
    .select()
    .maybeSingle();

  if (error) {
    console.error("deleteWish failed", { wishId, error });
    throw error;
  }

  return data || true;
}