import { google } from "googleapis";
import { GDocsInsertInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_insert",
  description: "Insert text at a specific position in a Google Doc",
  inputSchema: {
    type: "object",
    properties: {
      documentId: {
        type: "string",
        description: "ID of the Google Doc",
      },
      text: {
        type: "string",
        description: "Text to insert",
      },
      index: {
        type: "number",
        description: "Position to insert at (1-based index). Use 1 to insert at the beginning.",
      },
    },
    required: ["documentId", "text", "index"],
  },
} as const;

const docs = google.docs({ version: "v1" });

export async function insertInDoc(
  args: GDocsInsertInput,
): Promise<InternalToolResponse> {
  const { documentId, text, index } = args;

  try {
    // Google Docs API uses 1-based indexing
    // Index 1 is the start of the document content
    await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              text: text,
              location: {
                index: index,
              },
            },
          },
        ],
      },
    });

    return {
      content: [
        {
          type: "text",
          text: `Successfully inserted ${text.length} characters at index ${index} in document ${documentId}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error inserting text: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
