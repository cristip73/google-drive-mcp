import { schema as gdriveSearchSchema, search } from './gdrive_search.js';
import { schema as gdriveReadFileSchema, readFile } from './gdrive_read_file.js';
import { schema as gdriveShareSchema, share } from './gdrive_share.js';
import { schema as gdriveListPermissionsSchema, listPermissions } from './gdrive_list_permissions.js';
import { schema as gdriveCreateFolderSchema, createFolder } from './gdrive_create_folder.js';
import { schema as gsheetsUpdateCellSchema, updateCell } from './gsheets_update_cell.js';
import { schema as gsheetsReadSchema, readSheet } from './gsheets_read.js';
// Google Docs tools
import { schema as gdocsReadSchema, readDoc } from './gdocs_read.js';
import { schema as gdocsCreateSchema, createDoc } from './gdocs_create.js';
import { schema as gdocsAppendSchema, appendToDoc } from './gdocs_append.js';
import { schema as gdocsInsertSchema, insertInDoc } from './gdocs_insert.js';
import { schema as gdocsReplaceSchema, replaceInDoc } from './gdocs_replace.js';
import { schema as gdocsFormatSchema, formatDoc } from './gdocs_format.js';
import {
  Tool,
  GDriveSearchInput,
  GDriveReadFileInput,
  GDriveShareInput,
  GDriveListPermissionsInput,
  GDriveCreateFolderInput,
  GSheetsUpdateCellInput,
  GSheetsReadInput,
  GDocsReadInput,
  GDocsCreateInput,
  GDocsAppendInput,
  GDocsInsertInput,
  GDocsReplaceInput,
  GDocsFormatInput,
} from './types.js';

export const tools: [
  Tool<GDriveSearchInput>,
  Tool<GDriveReadFileInput>,
  Tool<GDriveShareInput>,
  Tool<GDriveListPermissionsInput>,
  Tool<GDriveCreateFolderInput>,
  Tool<GSheetsUpdateCellInput>,
  Tool<GSheetsReadInput>,
  Tool<GDocsReadInput>,
  Tool<GDocsCreateInput>,
  Tool<GDocsAppendInput>,
  Tool<GDocsInsertInput>,
  Tool<GDocsReplaceInput>,
  Tool<GDocsFormatInput>,
] = [
  // Google Drive tools
  {
    ...gdriveSearchSchema,
    handler: search,
  },
  {
    ...gdriveReadFileSchema,
    handler: readFile,
  },
  {
    ...gdriveShareSchema,
    handler: share,
  },
  {
    ...gdriveListPermissionsSchema,
    handler: listPermissions,
  },
  {
    ...gdriveCreateFolderSchema,
    handler: createFolder,
  },
  // Google Sheets tools
  {
    ...gsheetsUpdateCellSchema,
    handler: updateCell,
  },
  {
    ...gsheetsReadSchema,
    handler: readSheet,
  },
  // Google Docs tools
  {
    ...gdocsReadSchema,
    handler: readDoc,
  },
  {
    ...gdocsCreateSchema,
    handler: createDoc,
  },
  {
    ...gdocsAppendSchema,
    handler: appendToDoc,
  },
  {
    ...gdocsInsertSchema,
    handler: insertInDoc,
  },
  {
    ...gdocsReplaceSchema,
    handler: replaceInDoc,
  },
  {
    ...gdocsFormatSchema,
    handler: formatDoc,
  },
];