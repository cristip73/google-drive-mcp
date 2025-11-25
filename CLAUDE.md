# Google Drive MCP Server

MCP server pentru Google Drive, Docs și Sheets cu capabilități complete de citire și editare.

## Structura proiectului

```
├── index.ts           # Entry point, MCP server setup
├── auth.ts            # OAuth2 authentication & token refresh
├── tools/
│   ├── index.ts       # Tool registry
│   ├── types.ts       # TypeScript interfaces
│   ├── gdrive_search.ts
│   ├── gdrive_read_file.ts
│   ├── gsheets_read.ts
│   ├── gsheets_update_cell.ts
│   ├── gdocs_read.ts
│   ├── gdocs_create.ts
│   ├── gdocs_append.ts
│   ├── gdocs_insert.ts
│   ├── gdocs_replace.ts
│   └── gdocs_format.ts
```

## Build & Run

```bash
npm run build    # Compilează TypeScript
npm run watch    # Watch mode
```

Testare cu MCP Inspector:
```bash
npx @modelcontextprotocol/inspector node ./dist/index.js
```

## Tools disponibile

| Tool | Descriere |
|------|-----------|
| `gdrive_search` | Caută fișiere în Drive (cu filtre: fileType, folderId) |
| `gdrive_read_file` | Citește conținutul unui fișier |
| `gdrive_share` | Share fișier cu user/group/anyone |
| `gdrive_list_permissions` | Listează cine are acces la fișier |
| `gdrive_create_folder` | Creează folder nou |
| `gsheets_read` | Citește date din spreadsheet |
| `gsheets_update_cell` | Actualizează o celulă |
| `gdocs_read` | Citește un doc (markdown/json) |
| `gdocs_create` | Creează doc nou |
| `gdocs_append` | Adaugă text la final |
| `gdocs_insert` | Inserează text la poziție |
| `gdocs_replace` | Find & replace |
| `gdocs_format` | Aplică formatare (bold, italic, etc.) |

## Autentificare

- Credentials salvate în `.gdrive-server-credentials.json`
- Token refresh automat la fiecare 45 minute
- Variabile de mediu necesare: `CLIENT_ID`, `CLIENT_SECRET`, `GDRIVE_CREDS_DIR`

## gdrive_search - Parametri

- `query` (optional) - caută după nume
- `fileType` (optional) - filtrează după tip:
  - `folder`, `document`, `spreadsheet`, `presentation`, `form`, `drawing`
  - `pdf`, `image`, `video`, `audio`
  - sau orice mimeType raw
- `folderId` (optional) - caută în folder specific
- `pageSize`, `pageToken` - paginare

Exemple:
```json
// Toate folderele
{ "fileType": "folder" }

// Documente cu "Report" în nume
{ "query": "Report", "fileType": "document" }

// Tot din folder
{ "folderId": "1abc..." }

// Foldere cu nume specific
{ "query": "Projects", "fileType": "folder" }
```

## gdocs_format - Opțiuni de formatare

### Text styles
- `bold`, `italic`, `underline`, `strikethrough` (boolean)
- `fontSize` (number, în points)
- `foregroundColor` (hex string, ex: "#FF0000")

### Paragraph styles (namedStyleType)
- `HEADING_1` ... `HEADING_6`
- `TITLE`, `SUBTITLE`
- `NORMAL_TEXT`

Exemplu de apel:
```json
{
  "documentId": "...",
  "startIndex": 1,
  "endIndex": 20,
  "namedStyleType": "HEADING_1",
  "bold": true
}
```

Notă: Pentru paragraph styles, range-ul trebuie să includă paragraful.
