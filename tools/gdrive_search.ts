import { google } from "googleapis";
import { GDriveSearchInput, InternalToolResponse } from "./types.js";

// Map of common file types to mimeTypes
const FILE_TYPE_MAP: Record<string, string> = {
  folder: "application/vnd.google-apps.folder",
  document: "application/vnd.google-apps.document",
  spreadsheet: "application/vnd.google-apps.spreadsheet",
  presentation: "application/vnd.google-apps.presentation",
  form: "application/vnd.google-apps.form",
  drawing: "application/vnd.google-apps.drawing",
  pdf: "application/pdf",
  image: "image/",
  video: "video/",
  audio: "audio/",
};

export const schema = {
  name: "gdrive_search",
  description: "Search for files in Google Drive. Can filter by name, file type, and/or folder.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search by file name (optional if using fileType or folderId)",
      },
      fileType: {
        type: "string",
        description: "Filter by type: folder, document, spreadsheet, presentation, form, drawing, pdf, image, video, audio, or a raw mimeType",
      },
      folderId: {
        type: "string",
        description: "Search within a specific folder (folder ID)",
      },
      pageToken: {
        type: "string",
        description: "Token for the next page of results",
      },
      pageSize: {
        type: "number",
        description: "Number of results per page (max 100)",
      },
    },
    required: [],
  },
} as const;

export async function search(
  args: GDriveSearchInput,
): Promise<InternalToolResponse> {
  const drive = google.drive("v3");
  const conditions: string[] = [];

  // Filter by name if query provided
  if (args.query && args.query.trim()) {
    const escapedQuery = args.query.trim().replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    conditions.push(`name contains '${escapedQuery}'`);
  }

  // Filter by file type if provided
  if (args.fileType) {
    const fileType = args.fileType.toLowerCase();
    const mappedType = FILE_TYPE_MAP[fileType];

    if (mappedType) {
      // For partial mimeTypes (image/, video/, audio/), use "contains"
      if (mappedType.endsWith("/")) {
        conditions.push(`mimeType contains '${mappedType}'`);
      } else {
        conditions.push(`mimeType = '${mappedType}'`);
      }
    } else {
      // Assume it's a raw mimeType
      conditions.push(`mimeType = '${args.fileType}'`);
    }
  }

  // Filter by parent folder if provided
  if (args.folderId) {
    conditions.push(`'${args.folderId}' in parents`);
  }

  // Always exclude trashed files
  conditions.push("trashed = false");

  const searchQuery = conditions.join(" and ");

  const res = await drive.files.list({
    q: searchQuery,
    pageSize: args.pageSize || 10,
    pageToken: args.pageToken,
    orderBy: "modifiedTime desc",
    fields: "nextPageToken, files(id, name, mimeType, modifiedTime, size, parents)",
  });

  const fileList = res.data.files
    ?.map((file: any) => `${file.id} ${file.name} (${file.mimeType})`)
    .join("\n");

  let response = `Found ${res.data.files?.length ?? 0} files:\n${fileList}`;

  // Add pagination info if there are more results
  if (res.data.nextPageToken) {
    response += `\n\nMore results available. Use pageToken: ${res.data.nextPageToken}`;
  }

  return {
    content: [
      {
        type: "text",
        text: response,
      },
    ],
    isError: false,
  };
}
