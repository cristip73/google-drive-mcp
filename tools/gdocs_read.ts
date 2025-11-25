import { google, docs_v1 } from "googleapis";
import { GDocsReadInput, InternalToolResponse } from "./types.js";

export const schema = {
  name: "gdocs_read",
  description: "Read contents of a Google Doc. Returns content as markdown or structured JSON.",
  inputSchema: {
    type: "object",
    properties: {
      documentId: {
        type: "string",
        description: "ID of the Google Doc to read",
      },
      format: {
        type: "string",
        enum: ["markdown", "json"],
        description: "Output format: 'markdown' (default) or 'json' for structured content",
      },
    },
    required: ["documentId"],
  },
} as const;

const docs = google.docs({ version: "v1" });

export async function readDoc(
  args: GDocsReadInput,
): Promise<InternalToolResponse> {
  const { documentId, format = "markdown" } = args;

  try {
    const doc = await docs.documents.get({ documentId });
    const document = doc.data;

    if (format === "json") {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(document, null, 2),
          },
        ],
        isError: false,
      };
    }

    // Convert to markdown
    const markdown = documentToMarkdown(document);
    const content = markdown.trim() || "(Document is empty)";
    return {
      content: [
        {
          type: "text",
          text: `# ${document.title || "Untitled"}\n\n${content}`,
        },
      ],
      isError: false,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error reading document: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}

// Convert Google Docs document structure to Markdown
function documentToMarkdown(document: docs_v1.Schema$Document): string {
  const content = document.body?.content || [];
  let markdown = "";

  for (const element of content) {
    if (element.paragraph) {
      markdown += paragraphToMarkdown(element.paragraph);
    } else if (element.table) {
      markdown += tableToMarkdown(element.table);
    }
  }

  return markdown;
}

function paragraphToMarkdown(paragraph: docs_v1.Schema$Paragraph): string {
  const style = paragraph.paragraphStyle?.namedStyleType;
  let text = "";

  // Extract text from paragraph elements
  for (const element of paragraph.elements || []) {
    if (element.textRun) {
      let content = element.textRun.content || "";
      const textStyle = element.textRun.textStyle;

      // Apply inline formatting
      if (textStyle?.bold) content = `**${content.trim()}**`;
      if (textStyle?.italic) content = `*${content.trim()}*`;
      if (textStyle?.strikethrough) content = `~~${content.trim()}~~`;
      if (textStyle?.link?.url) content = `[${content.trim()}](${textStyle.link.url})`;

      text += content;
    }
  }

  // Apply heading styles
  switch (style) {
    case "HEADING_1":
      return `# ${text.trim()}\n\n`;
    case "HEADING_2":
      return `## ${text.trim()}\n\n`;
    case "HEADING_3":
      return `### ${text.trim()}\n\n`;
    case "HEADING_4":
      return `#### ${text.trim()}\n\n`;
    case "HEADING_5":
      return `##### ${text.trim()}\n\n`;
    case "HEADING_6":
      return `###### ${text.trim()}\n\n`;
    default:
      // Check for bullet lists
      if (paragraph.bullet) {
        const nestingLevel = paragraph.bullet.nestingLevel || 0;
        const indent = "  ".repeat(nestingLevel);
        return `${indent}- ${text.trim()}\n`;
      }
      return text.endsWith("\n") ? text : text + "\n";
  }
}

function tableToMarkdown(table: docs_v1.Schema$Table): string {
  const rows = table.tableRows || [];
  if (rows.length === 0) return "";

  let markdown = "\n";

  rows.forEach((row, rowIndex) => {
    const cells = row.tableCells || [];
    const cellTexts = cells.map((cell) => {
      const content = cell.content || [];
      return content
        .map((c) =>
          c.paragraph?.elements
            ?.map((e) => e.textRun?.content?.trim() || "")
            .join("") || ""
        )
        .join(" ")
        .trim();
    });

    markdown += `| ${cellTexts.join(" | ")} |\n`;

    // Add header separator after first row
    if (rowIndex === 0) {
      markdown += `| ${cellTexts.map(() => "---").join(" | ")} |\n`;
    }
  });

  return markdown + "\n";
}
