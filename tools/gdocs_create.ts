import { google } from "googleapis";
import { GDocsCreateInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_create",
  description: "Create a new Google Doc with optional initial content",
  inputSchema: {
    type: "object",
    properties: {
      title: {
        type: "string",
        description: "Title of the new document",
      },
      content: {
        type: "string",
        description: "Optional initial text content to add to the document",
      },
      folderId: {
        type: "string",
        description: "Optional Google Drive folder ID to create the document in",
      },
    },
    required: ["title"],
  },
} as const;

const drive = google.drive("v3");
const docs = google.docs({ version: "v1" });

export async function createDoc(
  args: GDocsCreateInput,
): Promise<InternalToolResponse> {
  const { title, content, folderId } = args;

  try {
    // Create the document using Drive API
    const fileMetadata: any = {
      name: title,
      mimeType: "application/vnd.google-apps.document",
    };

    if (folderId) {
      fileMetadata.parents = [folderId];
    }

    const file = await drive.files.create({
      requestBody: fileMetadata,
      fields: "id, name, webViewLink",
    });

    const documentId = file.data.id!;

    // If initial content provided, add it to the document
    if (content) {
      await docs.documents.batchUpdate({
        documentId,
        requestBody: {
          requests: [
            {
              insertText: {
                text: content,
                endOfSegmentLocation: {
                  segmentId: "",
                },
              },
            },
          ],
        },
      });
    }

    return {
      content: [
        {
          type: "text",
          text: `Created document "${title}"\nDocument ID: ${documentId}\nURL: ${file.data.webViewLink}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error creating document: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
