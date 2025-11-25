# Google Drive MCP Server

MCP server for Google Drive, Docs, and Sheets with full editing capabilities.

This project is based on code originally developed by Anthropic, PBC ([source](https://github.com/modelcontextprotocol/servers/tree/main/src/gdrive)) and isaacphi ([mcp-gdrive](https://github.com/isaacphi/mcp-gdrive)), licensed under the MIT License.

## Features

- **Google Drive**: Search and read files
- **Google Docs**: Create, read, edit, and format documents
- **Google Sheets**: Read and update spreadsheets

## Tools

### Google Drive

| Tool | Description |
|------|-------------|
| `gdrive_search` | Search for files in Google Drive |
| `gdrive_read_file` | Read contents of any file |

### Google Sheets

| Tool | Description |
|------|-------------|
| `gsheets_read` | Read data from a spreadsheet |
| `gsheets_update_cell` | Update a cell value |

### Google Docs

| Tool | Description |
|------|-------------|
| `gdocs_read` | Read document content as markdown or JSON |
| `gdocs_create` | Create a new document |
| `gdocs_append` | Append text to end of document |
| `gdocs_insert` | Insert text at specific position |
| `gdocs_replace` | Find and replace text |
| `gdocs_format` | Apply formatting (bold, italic, colors, etc.) |

## Tool Details

### gdrive_search
Search for files in Google Drive.
- `query` (string): Search query
- `pageToken` (string, optional): Token for pagination
- `pageSize` (number, optional): Results per page (max 100)

### gdrive_read_file
Read contents of a file from Google Drive.
- `fileId` (string): ID of the file to read

### gsheets_read
Read data from a Google Spreadsheet.
- `spreadsheetId` (string): The spreadsheet ID
- `ranges` (string[], optional): A1 notation ranges (e.g., `['Sheet1!A1:B10']`)
- `sheetId` (number, optional): Specific sheet ID

### gsheets_update_cell
Update a cell value in a Google Spreadsheet.
- `fileId` (string): Spreadsheet ID
- `range` (string): Cell in A1 notation (e.g., `'Sheet1!A1'`)
- `value` (string): New cell value

### gdocs_read
Read contents of a Google Doc.
- `documentId` (string): Google Doc ID
- `format` (string, optional): `'markdown'` (default) or `'json'`

### gdocs_create
Create a new Google Doc.
- `title` (string): Document title
- `content` (string, optional): Initial text content
- `folderId` (string, optional): Parent folder ID

### gdocs_append
Append text to the end of a document.
- `documentId` (string): Google Doc ID
- `text` (string): Text to append

### gdocs_insert
Insert text at a specific position.
- `documentId` (string): Google Doc ID
- `text` (string): Text to insert
- `index` (number): Position (1-based index)

### gdocs_replace
Find and replace text in a document.
- `documentId` (string): Google Doc ID
- `find` (string): Text to find
- `replace` (string): Replacement text
- `matchCase` (boolean, optional): Case-sensitive (default: true)

### gdocs_format
Apply text formatting to a range.
- `documentId` (string): Google Doc ID
- `startIndex` (number): Start position (1-based)
- `endIndex` (number): End position (exclusive)
- `bold` (boolean, optional): Apply bold
- `italic` (boolean, optional): Apply italic
- `underline` (boolean, optional): Apply underline
- `strikethrough` (boolean, optional): Apply strikethrough
- `fontSize` (number, optional): Font size in points
- `foregroundColor` (string, optional): Hex color (e.g., `'#FF0000'`)

## Resources

Files are accessible via `gdrive:///<file_id>` URIs:
- Google Docs → Markdown
- Sheets → CSV
- Presentations → Plain text
- Drawings → PNG
- Other files → Native format

## Setup

### 1. Google Cloud Console

1. [Create a Google Cloud project](https://console.cloud.google.com/projectcreate)
2. Enable these APIs:
   - [Google Drive API](https://console.cloud.google.com/apis/api/drive.googleapis.com)
   - [Google Sheets API](https://console.cloud.google.com/apis/api/sheets.googleapis.com)
   - [Google Docs API](https://console.cloud.google.com/apis/api/docs.googleapis.com)
3. [Configure OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent)
4. Add scopes:
   - `https://www.googleapis.com/auth/drive.readonly`
   - `https://www.googleapis.com/auth/spreadsheets`
   - `https://www.googleapis.com/auth/documents`
5. [Create OAuth Client ID](https://console.cloud.google.com/apis/credentials/oauthclient) (Desktop App)
6. Download credentials JSON

### 2. Local Setup

```bash
# Clone and install
git clone <repo-url>
cd google-drive-mcp
npm install

# Configure credentials
cp gcp-oauth.keys.json.example gcp-oauth.keys.json
# Edit with your OAuth credentials

# Create .env file
cat > .env << EOF
GDRIVE_CREDS_DIR=/path/to/config/directory
CLIENT_ID=<your-client-id>
CLIENT_SECRET=<your-client-secret>
EOF

# Build
npm run build

# Authenticate (first time)
node ./dist/index.js
```

### 3. Claude Desktop Configuration

Add to your Claude Desktop config:

```json
{
  "mcpServers": {
    "gdrive": {
      "command": "node",
      "args": ["/path/to/google-drive-mcp/dist/index.js"],
      "env": {
        "CLIENT_ID": "<your-client-id>",
        "CLIENT_SECRET": "<your-client-secret>",
        "GDRIVE_CREDS_DIR": "/path/to/config/directory"
      }
    }
  }
}
```

## License

MIT License - see LICENSE file for details.
