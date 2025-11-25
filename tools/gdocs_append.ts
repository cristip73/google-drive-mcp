import { google } from "googleapis";
import { GDocsAppendInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_append",
  description: "Append text to the end of a Google Doc",
  inputSchema: {
    type: "object",
    properties: {
      documentId: {
        type: "string",
        description: "ID of the Google Doc",
      },
      text: {
        type: "string",
        description: "Text to append to the document",
      },
    },
    required: ["documentId", "text"],
  },
} as const;

const docs = google.docs({ version: "v1" });

export async function appendToDoc(
  args: GDocsAppendInput,
): Promise<InternalToolResponse> {
  const { documentId, text } = args;

  try {
    // Append text at the end of the document
    await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              text: text,
              endOfSegmentLocation: {
                segmentId: "", // Empty string means main body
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
          text: `Successfully appended ${text.length} characters to document ${documentId}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error appending to document: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
