// Define base types for our tool system
export interface Tool<T> {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required: readonly string[];
  };
  handler: (args: T) => Promise<InternalToolResponse>;
}

// Our internal tool response format
export interface InternalToolResponse {
  content: {
    type: string;
    text: string;
  }[];
  isError: boolean;
}

// Input types for each tool
export interface GDriveSearchInput {
  query?: string;
  pageToken?: string;
  pageSize?: number;
  fileType?: string;  // folder, document, spreadsheet, presentation, pdf, image, video, audio, or raw mimeType
  folderId?: string;  // Search within this folder
}

export interface GDriveReadFileInput {
  fileId: string;
}

export interface GDriveShareInput {
  fileId: string;
  email?: string;
  role: string;  // reader, writer, commenter
  type: string;  // user, group, domain, anyone
  sendNotificationEmail?: boolean;
}

export interface GDriveListPermissionsInput {
  fileId: string;
}

export interface GDriveCreateFolderInput {
  name: string;
  parentId?: string;
}

export interface GSheetsUpdateCellInput {
  fileId: string;
  range: string;
  value: string;
}

export interface GSheetsReadInput {
  spreadsheetId: string;
  ranges?: string[]; // Optional A1 notation ranges like "Sheet1!A1:B10"
  sheetId?: number; // Optional specific sheet ID
}

// Google Docs tool input types
export interface GDocsReadInput {
  documentId: string;
  format?: "markdown" | "json";  // Output format
}

export interface GDocsCreateInput {
  title: string;
  content?: string;      // Initial content to add
  folderId?: string;     // Parent folder ID in Drive
}

export interface GDocsAppendInput {
  documentId: string;
  text: string;          // Text to append at end
}

export interface GDocsInsertInput {
  documentId: string;
  text: string;
  index: number;         // 1-based character index
}

export interface GDocsReplaceInput {
  documentId: string;
  find: string;          // Text to find
  replace: string;       // Replacement text
  matchCase?: boolean;   // Case-sensitive matching (default: true)
}

export interface GDocsFormatInput {
  documentId: string;
  startIndex: number;    // 1-based start index
  endIndex: number;      // 1-based end index
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontSize?: number;     // Font size in points
  foregroundColor?: string; // Hex color like "#FF0000"
  namedStyleType?: string; // HEADING_1, HEADING_2, ..., HEADING_6, TITLE, SUBTITLE, NORMAL_TEXT
}

