import { google } from "googleapis";
import { GDriveCreateFolderInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdrive_create_folder",
  description: "Create a new folder in Google Drive",
  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "Name of the folder to create",
      },
      parentId: {
        type: "string",
        description: "Optional parent folder ID. If not specified, creates in root.",
      },
    },
    required: ["name"],
  },
} as const;

const drive = google.drive("v3");

export async function createFolder(
  args: GDriveCreateFolderInput,
): Promise<InternalToolResponse> {
  const { name, parentId } = args;

  try {
    const fileMetadata: {
      name: string;
      mimeType: string;
      parents?: string[];
    } = {
      name,
      mimeType: "application/vnd.google-apps.folder",
    };

    if (parentId) {
      fileMetadata.parents = [parentId];
    }

    const result = await drive.files.create({
      requestBody: fileMetadata,
      fields: "id, name, webViewLink",
    });

    return {
      content: [
        {
          type: "text",
          text: `Created folder "${result.data.name}"\nFolder ID: ${result.data.id}\nURL: ${result.data.webViewLink}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error creating folder: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
