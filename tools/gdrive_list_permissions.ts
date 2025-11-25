import { google } from "googleapis";
import { GDriveListPermissionsInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdrive_list_permissions",
  description: "List all permissions (who has access) for a Google Drive file or folder",
  inputSchema: {
    type: "object",
    properties: {
      fileId: {
        type: "string",
        description: "ID of the file or folder to list permissions for",
      },
    },
    required: ["fileId"],
  },
} as const;

const drive = google.drive("v3");

export async function listPermissions(
  args: GDriveListPermissionsInput,
): Promise<InternalToolResponse> {
  const { fileId } = args;

  try {
    // Get file name
    const file = await drive.files.get({
      fileId,
      fields: "name",
    });

    // List permissions
    const result = await drive.permissions.list({
      fileId,
      fields: "permissions(id, type, role, emailAddress, displayName, domain)",
    });

    const permissions = result.data.permissions || [];

    if (permissions.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: `No permissions found for "${file.data.name}"`,
          },
        ],
        isError: false,
      };
    }

    // Format permissions list
    const permissionsList = permissions.map((p) => {
      let identity: string;
      if (p.type === "anyone") {
        identity = "Anyone (public)";
      } else if (p.type === "domain") {
        identity = `Domain: ${p.domain}`;
      } else {
        identity = p.emailAddress || p.displayName || "Unknown";
      }
      return `- ${identity}: ${p.role} (${p.type}) [id: ${p.id}]`;
    }).join("\n");

    return {
      content: [
        {
          type: "text",
          text: `Permissions for "${file.data.name}":\n${permissionsList}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error listing permissions: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
