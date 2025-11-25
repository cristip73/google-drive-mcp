import { google } from "googleapis";
import { GDriveShareInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdrive_share",
  description: "Share a Google Drive file or folder with a user, group, domain, or make it public",
  inputSchema: {
    type: "object",
    properties: {
      fileId: {
        type: "string",
        description: "ID of the file or folder to share",
      },
      email: {
        type: "string",
        description: "Email address of the user or group (required for type 'user' or 'group')",
      },
      role: {
        type: "string",
        description: "Permission role: reader, writer, or commenter",
      },
      type: {
        type: "string",
        description: "Type of grantee: user, group, domain, or anyone (public)",
      },
      sendNotificationEmail: {
        type: "boolean",
        description: "Whether to send a notification email (default: true)",
      },
    },
    required: ["fileId", "role", "type"],
  },
} as const;

const drive = google.drive("v3");

export async function share(
  args: GDriveShareInput,
): Promise<InternalToolResponse> {
  const { fileId, email, role, type, sendNotificationEmail } = args;

  try {
    // Validate email for user/group types
    if ((type === "user" || type === "group") && !email) {
      return {
        content: [
          {
            type: "text",
            text: "Error: email is required when type is 'user' or 'group'",
          },
        ],
        isError: true,
      };
    }

    // Build permission request body
    const permissionBody: {
      role: string;
      type: string;
      emailAddress?: string;
    } = { role, type };

    if (email && (type === "user" || type === "group")) {
      permissionBody.emailAddress = email;
    }

    // Create the permission
    const result = await drive.permissions.create({
      fileId,
      requestBody: permissionBody,
      sendNotificationEmail: sendNotificationEmail ?? true,
      fields: "id, type, role, emailAddress",
    });

    // Get file name for response
    const file = await drive.files.get({
      fileId,
      fields: "name",
    });

    const sharedWith = type === "anyone" ? "anyone (public)" : email || type;

    return {
      content: [
        {
          type: "text",
          text: `Shared "${file.data.name}" with ${sharedWith} as ${role}\nPermission ID: ${result.data.id}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error sharing file: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
