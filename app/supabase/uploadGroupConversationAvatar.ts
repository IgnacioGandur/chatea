import { sanitizeFilename } from "~/validators/custom-validators/sanitizeFilename";
import { supabaseAdmin } from "./supabase.server";

const bucketName = "group_profile_pictures";

export async function uploadGroupConversationAvatar(
    conversationId: number,
    file: File,
) {
    const sanitizedFilename = sanitizeFilename(file.name);
    const filePath = `${conversationId}/${Date.now()}-${sanitizedFilename}`;

    const { data, error } = await supabaseAdmin.storage
        .from(bucketName)
        .upload(filePath, file);

    if (error) {
        console.error("Supabase upload error: ", error);
        throw new Error("We were not able to upload your profile picture.");
    }

    const { data: uploadData } = supabaseAdmin.storage
        .from(bucketName)
        .getPublicUrl(data.path);

    return uploadData.publicUrl;
}
