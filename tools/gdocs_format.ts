import { google, docs_v1 } from "googleapis";
import { GDocsFormatInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_format",
  description: "Apply text and paragraph formatting to a range in a Google Doc. Can apply text styles (bold, italic, etc.) and/or paragraph styles (headings, title).",
  inputSchema: {
    type: "object",
    properties: {
      documentId: {
        type: "string",
        description: "ID of the Google Doc",
      },
      startIndex: {
        type: "number",
        description: "Start position (1-based index)",
      },
      endIndex: {
        type: "number",
        description: "End position (1-based index, exclusive)",
      },
      bold: {
        type: "boolean",
        description: "Apply bold formatting",
      },
      italic: {
        type: "boolean",
        description: "Apply italic formatting",
      },
      underline: {
        type: "boolean",
        description: "Apply underline formatting",
      },
      strikethrough: {
        type: "boolean",
        description: "Apply strikethrough formatting",
      },
      fontSize: {
        type: "number",
        description: "Font size in points (e.g., 12, 14, 18)",
      },
      foregroundColor: {
        type: "string",
        description: "Text color as hex string (e.g., '#FF0000' for red)",
      },
      namedStyleType: {
        type: "string",
        description: "Paragraph style: HEADING_1, HEADING_2, HEADING_3, HEADING_4, HEADING_5, HEADING_6, TITLE, SUBTITLE, or NORMAL_TEXT",
      },
    },
    required: ["documentId", "startIndex", "endIndex"],
  },
} as const;

const docs = google.docs({ version: "v1" });

// Parse hex color to RGB values (0-1 range)
function hexToRgb(hex: string): { red: number; green: number; blue: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    red: parseInt(result[1], 16) / 255,
    green: parseInt(result[2], 16) / 255,
    blue: parseInt(result[3], 16) / 255,
  };
}

export async function formatDoc(
  args: GDocsFormatInput,
): Promise<InternalToolResponse> {
  const {
    documentId,
    startIndex,
    endIndex,
    bold,
    italic,
    underline,
    strikethrough,
    fontSize,
    foregroundColor,
    namedStyleType,
  } = args;

  try {
    const requests: docs_v1.Schema$Request[] = [];
    const appliedFormatting: string[] = [];

    // Build text style request if any text formatting is specified
    const textStyle: docs_v1.Schema$TextStyle = {};
    const textFields: string[] = [];

    if (bold !== undefined) {
      textStyle.bold = bold;
      textFields.push("bold");
    }
    if (italic !== undefined) {
      textStyle.italic = italic;
      textFields.push("italic");
    }
    if (underline !== undefined) {
      textStyle.underline = underline;
      textFields.push("underline");
    }
    if (strikethrough !== undefined) {
      textStyle.strikethrough = strikethrough;
      textFields.push("strikethrough");
    }
    if (fontSize !== undefined) {
      textStyle.fontSize = {
        magnitude: fontSize,
        unit: "PT",
      };
      textFields.push("fontSize");
    }
    if (foregroundColor !== undefined) {
      const rgb = hexToRgb(foregroundColor);
      textStyle.foregroundColor = {
        color: {
          rgbColor: rgb,
        },
      };
      textFields.push("foregroundColor");
    }

    if (textFields.length > 0) {
      requests.push({
        updateTextStyle: {
          textStyle,
          range: {
            startIndex,
            endIndex,
          },
          fields: textFields.join(","),
        },
      });
      appliedFormatting.push(...textFields);
    }

    // Build paragraph style request if namedStyleType is specified
    if (namedStyleType !== undefined) {
      requests.push({
        updateParagraphStyle: {
          paragraphStyle: {
            namedStyleType: namedStyleType,
          },
          range: {
            startIndex,
            endIndex,
          },
          fields: "namedStyleType",
        },
      });
      appliedFormatting.push(namedStyleType);
    }

    if (requests.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: "No formatting options specified. Please provide at least one formatting option (bold, italic, underline, strikethrough, fontSize, foregroundColor, or namedStyleType).",
          },
        ],
        isError: true,
      };
    }

    await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests,
      },
    });

    return {
      content: [
        {
          type: "text",
          text: `Applied formatting (${appliedFormatting.join(", ")}) to range ${startIndex}-${endIndex} in document ${documentId}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error applying formatting: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
