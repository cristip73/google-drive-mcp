import { google } from "googleapis";
import { GDocsReplaceInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_replace",
  description: "Find and replace text in a Google Doc",
  inputSchema: {
    type: "object",
    properties: {
      documentId: {
        type: "string",
        description: "ID of the Google Doc",
      },
      find: {
        type: "string",
        description: "Text to find",
      },
      replace: {
        type: "string",
        description: "Replacement text",
      },
      matchCase: {
        type: "boolean",
        description: "Case-sensitive matching (default: true)",
      },
    },
    required: ["documentId", "find", "replace"],
  },
} as const;

const docs = google.docs({ version: "v1" });

export async function replaceInDoc(
  args: GDocsReplaceInput,
): Promise<InternalToolResponse> {
  const { documentId, find, replace, matchCase = true } = args;

  try {
    const response = await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            replaceAllText: {
              containsText: {
                text: find,
                matchCase: matchCase,
              },
              replaceText: replace,
            },
          },
        ],
      },
    });

    // Get the number of replacements made
    const replies = response.data.replies || [];
    const replaceReply = replies[0]?.replaceAllText;
    const occurrencesChanged = replaceReply?.occurrencesChanged || 0;

    return {
      content: [
        {
          type: "text",
          text: `Replaced ${occurrencesChanged} occurrence(s) of "${find}" with "${replace}" in document ${documentId}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error replacing text: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
