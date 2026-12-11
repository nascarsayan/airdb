import{Fn as e,Gp as t,Pn as n,Rn as r,Un as i,Vn as a,_p as o,gl as s,hl as c,ml as l,mr as u,vr as d,zn as f}from"./DQa5PHN2.js";var p=`
/**
 * Every table, view, record and field method throws a airDBError.
 * \`message\` reads like "Failed to update record 1 in table Tasks: <reason>".
 */
declare class airDBError extends Error {
  readonly name: 'airDBError'
  /** The method that failed, e.g. \`table.updateRecordAsync\`. */
  readonly operation: string
  readonly tableName?: string
  /** HTTP status of the failed request, when there was one. */
  readonly status?: number
  /** AirDB error code, e.g. \`ERR_RECORD_NOT_FOUND\`. */
  readonly code?: string
  readonly details?: {
    /** Response body of the failed request. */
    response?: unknown
    /** Ids already written when a batch write failed part way. */
    completedIds?: string[]
  }
  readonly cause?: unknown
}

/** A field id: accepted wherever a field name is, but not suggested, so names come first. */
type NcFieldId<S extends string> = S & { readonly __fieldId?: never }

/** A non-literal string (a name built at run time) passes; a literal must be a known name. */
type NcWideString<S> = string extends S ? string : never

type NcFilterScalar = string | number | boolean

/** Operators that compare against one value. */
type NcFilterValueOp = 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'nlike'
/** Operators that take a list of values. */
type NcFilterListOp = 'anyof' | 'nanyof' | 'allof' | 'nallof' | 'in'
/** Operators that take a \`[from, to]\` pair. */
type NcFilterRangeOp = 'btw' | 'nbtw'
/** Operators that take no value. */
type NcFilterNoValueOp = 'blank' | 'notblank' | 'null' | 'notnull' | 'empty' | 'notempty' | 'checked' | 'notchecked'

type NcFilterOp = NcFilterValueOp | NcFilterListOp | NcFilterRangeOp | NcFilterNoValueOp | 'isWithin'

/** Relative dates for \`eq\`, \`gt\`, … on a date field; they take no value. */
type NcDateRelativeSubOp =
  | 'today'
  | 'tomorrow'
  | 'yesterday'
  | 'oneWeekAgo'
  | 'oneWeekFromNow'
  | 'oneMonthAgo'
  | 'oneMonthFromNow'
/** Periods for \`isWithin\`; they take no value. */
type NcDatePeriodSubOp =
  | 'pastWeek'
  | 'pastMonth'
  | 'pastYear'
  | 'nextWeek'
  | 'nextMonth'
  | 'nextYear'
  | 'thisCalendarWeek'
  | 'thisCalendarMonth'
  | 'thisCalendarYear'
  | 'lastCalendarWeek'
  | 'lastCalendarMonth'
  | 'lastCalendarYear'
  | 'nextCalendarWeek'
  | 'nextCalendarMonth'
  | 'nextCalendarYear'

/** Date sub-operators: \`{ operator: 'eq', sub_operator: 'exactDate', value: '2026-01-31' }\`, \`{ operator: 'isWithin', sub_operator: 'pastWeek' }\`. */
type NcFilterSubOp =
  | NcDateRelativeSubOp
  | NcDatePeriodSubOp
  | 'daysAgo'
  | 'daysFromNow'
  | 'exactDate'
  | 'pastNumberOfDays'
  | 'nextNumberOfDays'
  | 'dateRange'

/** Conditions on field \`F\` with operators \`Op\` and values \`V\`; each operator gets the value shape it needs. */
type NcConditionOf<F, Op extends string, V> =
  | { field: F; operator: Extract<Op, NcFilterValueOp>; value: V; sub_operator?: never }
  | { field: F; operator: Extract<Op, NcFilterListOp>; value: V | ReadonlyArray<V>; sub_operator?: never }
  | { field: F; operator: Extract<Op, NcFilterRangeOp>; value: readonly [V, V]; sub_operator?: never }
  | { field: F; operator: Extract<Op, NcFilterNoValueOp>; value?: never; sub_operator?: never }

/**
 * Conditions on date field \`F\` with operators \`Op\`. Every comparison names a \`sub_operator\`;
 * calendar dates are \`{ sub_operator: 'exactDate', value: 'YYYY-MM-DD' }\`.
 */
type NcDateConditionOf<F, Op extends string> =
  | { field: F; operator: Extract<Op, NcFilterValueOp>; sub_operator: 'exactDate'; value: string }
  | { field: F; operator: Extract<Op, NcFilterValueOp>; sub_operator: NcDateRelativeSubOp; value?: never }
  | { field: F; operator: Extract<Op, NcFilterValueOp>; sub_operator: 'daysAgo' | 'daysFromNow'; value: number }
  | { field: F; operator: Extract<Op, 'isWithin'>; sub_operator: NcDatePeriodSubOp; value?: never }
  | { field: F; operator: Extract<Op, 'isWithin'>; sub_operator: 'pastNumberOfDays' | 'nextNumberOfDays'; value: number }
  | { field: F; operator: Extract<Op, 'isWithin'>; sub_operator: 'dateRange'; value: readonly [string, string] }
  | { field: F; operator: Extract<Op, NcFilterNoValueOp>; value?: never; sub_operator?: never }

type NcWhereTrim<S extends string> = S extends \` \${infer R}\` ? NcWhereTrim<R> : S extends \`\${infer R} \` ? NcWhereTrim<R> : S

/**
 * What a where string is checked against, generated per table:
 * \`ops\` (field name or id → operators), \`hints\` (field → operators as text),
 * \`dates\` (date field names and ids), \`name\` and \`fields\` (names as text).
 */
interface NcWhereSpec {
  ops: { [field: string]: string }
  hints: { [field: string]: string }
  dates: string
  name: string
  fields: string
}

/** Checks one \`field,op,…\` condition against the table; '' when valid. */
type NcWhereAtomError<A extends string, S extends NcWhereSpec> =
  NcWhereTrim<A> extends \`"\${infer Q}"\${infer R}\` ? NcWhereFieldError<Q, R, S>
  : NcWhereTrim<A> extends \`'\${infer Q}'\${infer R}\` ? NcWhereFieldError<Q, R, S>
  : NcWhereTrim<A> extends \`"\${string}\` | \`'\${string}\` ? ''
  : NcWhereTrim<A> extends \`\${infer Fd},\${infer R}\` ? NcWhereFieldError<NcWhereTrim<Fd>, \`,\${R}\`, S>
  : string extends A ? ''
  : NcWhereTrim<A> extends keyof S['ops'] ? \`(\${NcWhereTrim<A>}) needs an operator. Use one of: \${S['hints'][NcWhereTrim<A>]}\`
  : \`(\${A}) needs a field and an operator: (field,operator,value)\`

/** The token up to the next comma. */
type NcWhereToken<S extends string> = NcWhereTrim<S extends \`\${infer H},\${string}\` ? H : S>
type NcWhereAfterComma<S extends string> = S extends \`\${string},\${infer R}\` ? R : ''

/** Operators that take no value, so a date field needs no sub-operator with them. */
type NcWhereNoValueOp = NcFilterNoValueOp | 'is' | 'isnot' | 'isblank' | 'is_blank' | 'isnotblank' | 'is_not_blank' | 'is_notblank'

type NcWhereFieldError<Fd extends string, Rest extends string, S extends NcWhereSpec> =
  string extends Fd ? ''
  : (NcWhereTrim<Rest> extends \`,\${infer R}\` ? R : '') extends infer R extends string
    ? NcWhereToken<R> extends infer O extends string
      ? string extends O ? ''
        : Fd extends keyof S['ops']
          ? O extends '' ? \`(\${Fd}) needs an operator. Use one of: \${S['hints'][Fd]}\`
            : O extends S['ops'][Fd] ? NcWhereDateError<Fd, O, NcWhereToken<NcWhereAfterComma<R>>, S>
            : \`"\${O}" is not an operator for \${Fd}. Use one of: \${S['hints'][Fd]}\`
        : Fd extends \`\${infer L}.\${infer Sub}\`
          ? L extends keyof S['ops'] ? (Lowercase<Sub> extends 'id' ? '' : \`Only \${L}.id is supported after a link field\`)
            : \`Unknown field "\${Fd}" in \${S['name']}. Fields: \${S['fields']}\`
        : \`Unknown field "\${Fd}" in \${S['name']}. Fields: \${S['fields']}\`
      : never
    : never

/** v3 reads the token after the operator on a date field as its sub-operator. */
type NcWhereDateError<Fd extends string, O extends string, Sub extends string, S extends NcWhereSpec> =
  Fd extends S['dates']
    ? O extends NcWhereNoValueOp ? ''
      : string extends Sub ? ''
      : Sub extends NcFilterSubOp ? ''
      : \`\${Fd} is a date field, so name a sub-operator: (\${Fd},\${O},exactDate,\${Sub}) or (\${Fd},\${O},today)\`
    : ''

/** Walks every \`(\` of a where string and checks each condition. */
type NcWhereError<W extends string, S extends NcWhereSpec> =
  W extends \`\${string}(\${infer Rest}\`
    ? Rest extends \`(\${string}\` ? NcWhereError<Rest, S>
      : Rest extends \`\${infer A})\${infer Tail}\`
        ? NcWhereAtomError<A, S> extends '' ? NcWhereError<Tail, S> : NcWhereAtomError<A, S>
        : 'A condition is missing its closing ")"'
    : ''

/**
 * A where string checked against a table: \`(Status,eq,Open)~and(Amount,gt,5)\`.
 * Valid strings keep their own type; a bad one becomes the message saying what is wrong.
 * Strings built at runtime are accepted; their literal parts are still checked.
 */
type NcWhereOf<W extends string, S extends NcWhereSpec> =
  string extends W ? W
  : W extends \`\${string}(\${string}\` ? (NcWhereError<W, S> extends '' ? W : \`✖ \${NcWhereError<W, S>}\`)
  : W extends '' ? W
  : '✖ Wrap each condition in parentheses: (field,operator,value)'

/** A condition on field \`F\` with any operator; used where the value type is not known. */
interface NcFilterConditionOn<F> {
  field: F
  operator: NcFilterOp
  /** Date fields only, and required there for every comparison. */
  sub_operator?: NcFilterSubOp
  /** A list for \`anyof\`, \`in\`, …; \`[from, to]\` for \`btw\`. */
  value?: NcFilterScalar | ReadonlyArray<string | number> | null
}

/** A condition on any field: its title (case-insensitive), id, or the Field itself. */
type NcFilterCondition = NcFilterConditionOn<Field | string>

/**
 * A condition or a group of them, in the v3 API's shape.
 * @example { group_operator: 'OR', filters: [{ field: 'Status', operator: 'eq', value: 'Open' }, { field: 'Done', operator: 'checked' }] }
 */
type NcFilterOf<C> = C | { group_operator: 'AND' | 'OR'; filters: ReadonlyArray<NcFilterOf<C>>; field?: never }

type NcFilter = NcFilterOf<NcFilterCondition>

/** A record or its id. */
type NcRecordRef = string | number | airDBRecord

/**
 * A file to upload: bytes (\`Uint8Array\`, Node's \`Buffer\`, \`ArrayBuffer\`), a \`Blob\`/\`File\`
 * (e.g. from \`input.fileAsync\`), or text, sent as UTF-8.
 */
type NcScriptFile = Uint8Array | ArrayBuffer | ArrayBufferView | Blob | NcBlob | string

interface NcUploadOptions {
  /** Defaults to the File's name, else \`file\`. */
  filename?: string
  /** Defaults to the Blob's type, else one inferred from \`filename\` (\`.csv\` → \`text/csv\`). */
  contentType?: string
}

/** One entry of an Attachment cell, as \`getCellValue\` returns it. */
interface NcAttachmentRef {
  title?: string
  mimetype?: string
  url?: string
  signedUrl?: string
  signedPath?: string
}

interface NcAttachmentContent {
  bytes: Uint8Array
  filename: string
  contentType: string
  size: number
}

interface NcUpsertResult<R extends airDBRecord = airDBRecord> {
  id: string
  /** Whether the record was created or an existing one matched and was updated. */
  status: 'inserted' | 'updated'
  record: R
}

declare interface airDBRecord {
  /** The table this record belongs to. */
  readonly table: Table

  /**
   * Links records through a Links field of this record. Existing links stay.
   * @example await task.linkAsync('Tags', ['t1', 't2'])
   */
  linkAsync(field: Field | string, records: NcRecordRef | ReadonlyArray<NcRecordRef>): Promise<void>

  /** Removes the given links from this record. Other links stay. */
  unlinkAsync(field: Field | string, records: NcRecordRef | ReadonlyArray<NcRecordRef>): Promise<void>

  /**
   * Uploads a file into an Attachment field of this record, after the files already there.
   * Resolves to the record as saved. To replace or remove files, update the field instead.
   * @example await record.uploadAttachmentAsync('Files', csvText, { filename: 'march.csv' })
   */
  uploadAttachmentAsync(field: Field | string, file: NcScriptFile, options?: NcUploadOptions): Promise<airDBRecord>
}

declare interface Table {
  /**
   * Number of records matching \`where\` / \`filter\` (all records when neither is given).
   */
  countRecordsAsync(options?: { where?: string; filter?: NcFilter }): Promise<number>

  /**
   * Creates or updates records matched on 1–3 fields, 10 per request.
   * Batches are not atomic together: if one fails,
   * \`error.details.completedIds\` lists the records already written.
   * @example await table.upsertRecordsAsync([{ fields: { Email: 'a@b.co', Name: 'A' } }], { matchOn: ['Email'] })
   */
  upsertRecordsAsync(
    records: Array<{ fields: { [key: string]: unknown } } | { [key: string]: unknown }>,
    options: { matchOn: [Field | string] | [Field | string, Field | string] | [Field | string, Field | string, Field | string] },
  ): Promise<NcUpsertResult[]>

  /** Links records to \`record\` through a Links field. Existing links stay. */
  linkRecordsAsync(record: NcRecordRef, field: Field | string, records: NcRecordRef | ReadonlyArray<NcRecordRef>): Promise<void>

  /** Removes the given links from \`record\`. Other links stay. */
  unlinkRecordsAsync(record: NcRecordRef, field: Field | string, records: NcRecordRef | ReadonlyArray<NcRecordRef>): Promise<void>

  /**
   * Uploads a file into an Attachment field of \`record\`, after the files already there.
   * Resolves to the record as saved.
   */
  uploadAttachmentAsync(
    record: NcRecordRef,
    field: Field | string,
    file: NcScriptFile,
    options?: NcUploadOptions,
  ): Promise<airDBRecord>
}

declare interface View {
  /** Number of records in this view (its filters apply) matching \`where\` / \`filter\`. */
  countRecordsAsync(options?: { where?: string; filter?: NcFilter }): Promise<number>
}

/**
 * AirDB's v3 API for this base, called as the user running the script.
 */
declare const nocodb: {
  /**
   * \`path\` must start with \`/api/v3/data/{baseId}/\` or \`/api/v3/meta/bases/{baseId}/\`.
   * @example await nocodb.requestAsync({ path: \`/api/v3/data/\${base.id}/\${table.id}/records\`, query: { pageSize: 10 } })
   */
  requestAsync<T = unknown>(req: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
    path: string
    query?: Record<string, string | number | boolean | undefined>
    body?: unknown
  }): Promise<{ status: number; data: T }>

  /**
   * Downloads one entry of an Attachment cell.
   * Files stored on the instance's local disk can be read only in the Scripts editor.
   * @example
   * const [file] = record.getCellValue('Files') ?? []
   * const { bytes, filename, contentType } = await nocodb.readAttachmentAsync(file)
   * await other.uploadAttachmentAsync('Archive', bytes, { filename, contentType })
   */
  readAttachmentAsync(attachment: NcAttachmentRef): Promise<NcAttachmentContent>
}
`,m=class m{tables=[];readOnlyFieldTypes=new Set([o.ID,o.UUID,o.CreatedBy,o.LastModifiedBy,o.CreatedTime,o.LastModifiedTime,o.Formula,o.Rollup,o.Lookup,o.Button,o.QrCode,o.Barcode,o.AutoNumber,o.Order]);sortFieldsReadonlyLast(e){return[...e].sort((e,t)=>{let n=e.system||this.readOnlyFieldTypes.has(e.type);return n===(t.system||this.readOnlyFieldTypes.has(t.type))?0:n?1:-1})}initialCodeForScripts=`
declare let console: {
  log(...args: Array<unknown>): void
  warn(...args: Array<unknown>): void
  error(...args: Array<unknown>): void
}

// Color options
type ScriptColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange' | 'gray';

// Icon options (comprehensive list)
type ScriptIcon = 
  // Layout & Structure
  | 'columns' | 'grid' | 'layout' | 'sidebar'
  // Navigation & Arrows
  | 'arrowUp' | 'arrowDown' | 'arrowLeft' | 'arrowRight'
  | 'arrowUpLeft' | 'arrowUpRight' | 'arrowDownLeft' | 'arrowDownRight'
  | 'chevronUp' | 'chevronDown' | 'chevronLeft' | 'chevronRight'
  | 'chevronsUp' | 'chevronsDown' | 'chevronsLeft' | 'chevronsRight'
  | 'cornerUpLeft' | 'cornerUpRight' | 'cornerDownLeft' | 'cornerDownRight'
  | 'cornerLeftUp' | 'cornerLeftDown' | 'cornerRightUp' | 'cornerRightDown'
  // Actions & Controls
  | 'play' | 'pause' | 'stop' | 'skipForward' | 'skipBack' | 'fastForward' | 'rewind' | 'shuffle' | 'repeat'
  // Media Controls (Circle variants)
  | 'playCircle' | 'pauseCircle' | 'arrowUpCircle' | 'arrowDownCircle' | 'arrowLeftCircle' | 'arrowRightCircle'
  // Basic Actions
  | 'add' | 'remove' | 'close' | 'check' | 'edit' | 'edit2' | 'edit3' | 'delete' | 'trash' | 'trash2' | 'copy' | 'cut' | 'save'
  // Circle Actions
  | 'addCircle' | 'removeCircle' | 'closeCircle' | 'checkCircle'
  // Square Actions
  | 'addSquare' | 'removeSquare' | 'closeSquare' | 'checkSquare'
  // Files & Documents
  | 'file' | 'fileText' | 'filePlus' | 'fileMinus' | 'fileSearch' | 'folder' | 'folderPlus' | 'folderMinus' | 'document'
  // Communication
  | 'mail' | 'message' | 'messageSquare' | 'phone' | 'phoneCall' | 'phoneIncoming' | 'phoneOutgoing' 
  | 'phoneMissed' | 'phoneForwarded' | 'phoneOff'
  // Users & People
  | 'user' | 'users' | 'userPlus' | 'userMinus' | 'userCheck' | 'userX'
  // Technology & Devices
  | 'smartphone' | 'tablet' | 'monitor' | 'tv' | 'camera' | 'cameraOff' | 'video' | 'videoOff' | 'mic' | 'micOff'
  // Audio & Volume
  | 'volume' | 'volume1' | 'volume2' | 'volumeX' | 'speaker' | 'mute' | 'headphone'
  // Network & Connectivity
  | 'wifi' | 'wifiOff' | 'bluetooth' | 'cast' | 'airplay'
  // Cloud & Storage
  | 'cloud' | 'cloudOff' | 'cloudSnow' | 'uploadCloud' | 'downloadCloud' | 'upload' | 'download'
  // Data & Analytics
  | 'database' | 'server' | 'hardDrive' | 'barChart' | 'barChart2' | 'pieChart' | 'trendingUp' | 'trendingDown' | 'activity'
  // Text & Formatting
  | 'type' | 'bold' | 'italic' | 'underline' | 'alignLeft' | 'alignCenter' | 'alignRight' | 'alignJustify'
  | 'heading1' | 'heading2' | 'heading3' | 'quote'
  // Lists & Organization
  | 'list' | 'numberList' | 'checkList' | 'menu'
  // Navigation & Interface
  | 'home' | 'search' | 'searchDuo' | 'filter' | 'settings' | 'settingsDuo' | 'sliders' | 'more' | 'moreVertical'
  // Status & Notifications
  | 'bell' | 'bellOff' | 'notification' | 'alert' | 'alertFilled' | 'alertTriangle' | 'alertOctagon' | 'info'
  // Security & Privacy
  | 'lock' | 'unlock' | 'key' | 'shield' | 'shieldOff' | 'eye' | 'eyeOff'
  // Authentication
  | 'logIn' | 'logOut'
  // Shapes & Symbols
  | 'circle' | 'square' | 'triangle' | 'hexagon' | 'octagon' | 'star' | 'heart' | 'target' | 'crosshair'
  // Tools & Utilities
  | 'tool' | 'wrench' | 'paintRoller' | 'penTool' | 'crop' | 'move'
  // Size & View Controls
  | 'maximize' | 'maximize2' | 'minimize' | 'minimize2' | 'zoomIn' | 'zoomOut'
  // Rotation & Transform
  | 'rotateCw' | 'rotateCcw' | 'refreshCw' | 'refreshCcw' | 'refresh'
  // Toggle & Switch
  | 'toggleLeft' | 'toggleRight'
  // Links & Sharing
  | 'link' | 'link2' | 'externalLink' | 'share' | 'share2' | 'send'
  // Business & Finance
  | 'briefcase' | 'dollarSign' | 'creditCard' | 'package' | 'box'
  // Office & Productivity
  | 'clipboard' | 'calendar' | 'clock' | 'bookmark' | 'printer' | 'inbox'
  // Development & Code
  | 'code' | 'codeBlock' | 'terminal' | 'command' | 'gitBranch' | 'gitCommit' | 'gitPullRequest'
  // Geography & Location
  | 'globe' | 'mapPin' | 'navigation' | 'navigation2' | 'compass'
  // Emotions & Reactions
  | 'smile' | 'frown' | 'thumbsUp' | 'thumbsDown'
  // Energy & Power
  | 'power' | 'battery' | 'batteryCharging' | 'zap' | 'zapOff'
  // Nature & Elements
  | 'droplet' | 'moon'
  // Entertainment & Media
  | 'disc' | 'film' | 'radio'
  // Learning & Knowledge
  | 'book' | 'bookOpen'
  // Symbols & Characters
  | 'hash' | 'atSign' | 'percent' | 'slash'
  // Organization & Structure
  | 'layers' | 'flag' | 'award'
  // Interface Elements
  | 'loader' | 'mousePointer' | 'image' | 'paperclip' | 'pocket'
  // Special/Unique
  | 'autoAwesome' | 'magic' | 'ai' | 'rss' | 'webhook' | 'megaphone' | 'conditions' | 'integration' | 'base' | 'baseDuo'
  // Social Media & Platforms
  | 'github' | 'gitlab' | 'instagram' | 'linkedin' | 'youtube' | 'chrome'
  // Logo Icons - AI & Tools
  | 'openai' | 'claude' | 'gemini' | 'groq' | 'ollama'
  // Logo Icons - Communication
  | 'slack' | 'discord' | 'teams' | 'telegram' | 'whatsapp' | 'twitter' | 'facebook'
  // Logo Icons - Productivity
  | 'gmail' | 'outlook' | 'googleDrive' | 'dropbox' | 'boxLogo'
  // Logo Icons - Project Management
  | 'asana' | 'jira' | 'trello' | 'miro'
  // Logo Icons - Design & Development
  | 'figma' | 'framer' | 'bitbucket'
  // Logo Icons - Business & CRM
  | 'salesforce' | 'hubspot' | 'pipedrive' | 'zoho' | 'dynamics'
  // Logo Icons - HR & Recruiting
  | 'greenhouse' | 'lever' | 'workday'
  // Logo Icons - Support & Service
  | 'zendesk' | 'freshdesk' | 'intercom'
  // Logo Icons - Marketing & Analytics
  | 'mailchimp' | 'surveymonkey' | 'typeform'
  // Logo Icons - Finance & Payments
  | 'stripe' | 'quickbooks'
  // Logo Icons - Communication & APIs
  | 'twilio'
  // Logo Icons - Entertainment
  | 'twitch';

// Script step configuration
interface ScriptStepConfig {
  title: string;
  description?: string;
  icon?: ScriptIcon;
  color?: ScriptColor;
}

// Colors object with proper typing
interface ScriptColors {
  readonly red: 'red';
  readonly blue: 'blue';
  readonly green: 'green';
  readonly yellow: 'yellow';
  readonly purple: 'purple';
  readonly orange: 'orange';
  readonly gray: 'gray';
}

// Icons object with proper typing
interface ScriptIcons {
  // Layout & Structure
  readonly columns: 'ncColumns';
  readonly grid: 'ncGrid';
  readonly layout: 'ncLayout';
  readonly sidebar: 'ncSidebar';
  
  // Navigation & Arrows
  readonly arrowUp: 'ncArrowUp';
  readonly arrowDown: 'ncArrowDown2';
  readonly arrowLeft: 'ncArrowLeft';
  readonly arrowRight: 'ncArrowRight';
  readonly arrowUpLeft: 'ncArrowUpLeft';
  readonly arrowUpRight: 'ncArrowUpRight';
  readonly arrowDownLeft: 'ncArrowDownLeft';
  readonly arrowDownRight: 'ncArrowDownRight';
  readonly chevronUp: 'ncChevronUp';
  readonly chevronDown: 'ncChevronDown';
  readonly chevronLeft: 'ncChevronLeft';
  readonly chevronRight: 'ncChevronRight';
  readonly chevronsUp: 'ncChevronsUp';
  readonly chevronsDown: 'ncChevronsDown';
  readonly chevronsLeft: 'ncChevronsLeft';
  readonly chevronsRight: 'ncChevronsRight';
  readonly cornerUpLeft: 'ncCornerUpLeft';
  readonly cornerUpRight: 'ncCornerUpRight';
  readonly cornerDownLeft: 'ncCornerDownLeft';
  readonly cornerDownRight: 'ncCornerDownRight';
  readonly cornerLeftUp: 'ncCornerLeftUp';
  readonly cornerLeftDown: 'ncCornerLeftDown';
  readonly cornerRightUp: 'ncCornerRightUp';
  readonly cornerRightDown: 'ncCornerRightDown';
  
  // Actions & Controls
  readonly play: 'ncPlay';
  readonly pause: 'ncPause';
  readonly stop: 'ncStopCircle';
  readonly skipForward: 'ncSkipForward';
  readonly skipBack: 'ncSkipBack';
  readonly fastForward: 'ncFastForward';
  readonly rewind: 'ncRewind';
  readonly shuffle: 'ncShuffle';
  readonly repeat: 'ncRepeat';
  
  // Media Controls (Circle variants)
  readonly playCircle: 'ncPlayCircle';
  readonly pauseCircle: 'ncPauseCircle';
  readonly arrowUpCircle: 'ncArrowUpCircle';
  readonly arrowDownCircle: 'ncArrowDownCircle';
  readonly arrowLeftCircle: 'ncArrowLeftCircle';
  readonly arrowRightCircle: 'ncArrowRightCircle';
  
  // Basic Actions
  readonly add: 'ncPlus';
  readonly remove: 'ncMinus';
  readonly close: 'ncX';
  readonly check: 'ncCheck';
  readonly edit: 'ncEdit';
  readonly edit2: 'ncEdit2';
  readonly edit3: 'ncEdit3';
  readonly delete: 'ncDelete';
  readonly trash: 'ncTrash';
  readonly trash2: 'ncTrash2';
  readonly copy: 'ncCopy';
  readonly cut: 'ncScissors';
  readonly save: 'ncSave2';
  
  // Circle Actions
  readonly addCircle: 'ncPlusCircle';
  readonly removeCircle: 'ncMinusCircle';
  readonly closeCircle: 'ncXCircle';
  readonly checkCircle: 'ncCheckCircle';
  
  // Square Actions
  readonly addSquare: 'ncPlusSquare';
  readonly removeSquare: 'ncMinusSquare';
  readonly closeSquare: 'ncXSquare';
  readonly checkSquare: 'ncCheckSquare';
  
  // Files & Documents
  readonly file: 'ncFile';
  readonly fileText: 'ncFileText';
  readonly filePlus: 'ncFilePlus';
  readonly fileMinus: 'ncFileMinus';
  readonly fileSearch: 'ncFileSearch';
  readonly folder: 'ncFolder';
  readonly folderPlus: 'ncFolderPlus';
  readonly folderMinus: 'ncFolderMinus';
  readonly document: 'ncFileText';
  
  // Communication
  readonly mail: 'ncMail';
  readonly message: 'ncMessageCircle';
  readonly messageSquare: 'ncMessageSquare';
  readonly phone: 'ncPhone';
  readonly phoneCall: 'ncPhoneCall';
  readonly phoneIncoming: 'ncPhoneIncoming';
  readonly phoneOutgoing: 'ncPhoneOutgoing';
  readonly phoneMissed: 'ncPhoneMissed';
  readonly phoneForwarded: 'ncPhoneForwarded';
  readonly phoneOff: 'ncPhoneOff';
  
  // Users & People
  readonly user: 'ncUser';
  readonly users: 'ncUsers';
  readonly userPlus: 'ncUserPlus';
  readonly userMinus: 'ncUserMinus';
  readonly userCheck: 'ncUserCheck';
  readonly userX: 'ncUserX';
  
  // Technology & Devices
  readonly smartphone: 'ncSmartphone';
  readonly tablet: 'ncTablet';
  readonly monitor: 'ncMonitor';
  readonly tv: 'ncTv';
  readonly camera: 'ncCamera';
  readonly cameraOff: 'ncCameraOff';
  readonly video: 'ncVideo';
  readonly videoOff: 'ncVideoOff';
  readonly mic: 'ncMic';
  readonly micOff: 'ncMicOff';
  
  // Audio & Volume
  readonly volume: 'ncVolume';
  readonly volume1: 'ncVolume1';
  readonly volume2: 'ncVolume2';
  readonly volumeX: 'ncVolumeX';
  readonly speaker: 'ncVolume2';
  readonly mute: 'ncVolumeX';
  readonly headphone: 'ncHeadphone';
  
  // Network & Connectivity
  readonly wifi: 'ncWifi';
  readonly wifiOff: 'ncWifiOff';
  readonly bluetooth: 'ncBluetooth';
  readonly cast: 'ncCast';
  readonly airplay: 'ncAirplay';
  
  // Cloud & Storage
  readonly cloud: 'ncCloud';
  readonly cloudOff: 'ncCloudOff';
  readonly cloudSnow: 'ncCloudSnow';
  readonly uploadCloud: 'ncUploadCloud';
  readonly downloadCloud: 'ncDownloadCloud';
  readonly upload: 'ncUpload';
  readonly download: 'ncDownload';
  
  // Data & Analytics
  readonly database: 'ncDatabase';
  readonly server: 'ncServer';
  readonly hardDrive: 'ncHardDrive';
  readonly barChart: 'ncBarChart';
  readonly barChart2: 'ncBarChart2';
  readonly pieChart: 'ncPieChart';
  readonly trendingUp: 'ncTrendingUp';
  readonly trendingDown: 'ncTrendingDown';
  readonly activity: 'ncActivity';
  
  // Text & Formatting
  readonly type: 'ncType';
  readonly bold: 'ncBold';
  readonly italic: 'ncItalic';
  readonly underline: 'ncUnderline';
  readonly alignLeft: 'ncAlignLeft';
  readonly alignCenter: 'ncAlignCenter';
  readonly alignRight: 'ncAlignRight';
  readonly alignJustify: 'ncAlignJustify';
  readonly heading1: 'ncHeading1';
  readonly heading2: 'ncHeading2';
  readonly heading3: 'ncHeading3';
  readonly quote: 'ncQuote';
  
  // Lists & Organization
  readonly list: 'ncList';
  readonly numberList: 'ncNumberList';
  readonly checkList: 'ncCheckList';
  readonly menu: 'ncMenu';
  
  // Navigation & Interface
  readonly home: 'ncHome';
  readonly search: 'ncSearch';
  readonly searchDuo: 'ncSearchDuo';
  readonly filter: 'ncFilter';
  readonly settings: 'ncSettings';
  readonly settingsDuo: 'ncSettingsDuo';
  readonly sliders: 'sliders';
  readonly more: 'ncMoreHorizontal';
  readonly moreVertical: 'ncMoreVertical';
  
  // Status & Notifications
  readonly bell: 'ncBell';
  readonly bellOff: 'ncBellOff';
  readonly notification: 'ncNotificationDuo';
  readonly alert: 'ncAlertCircle';
  readonly alertFilled: 'ncAlertCircleFilled';
  readonly alertTriangle: 'ncAlertTriangle';
  readonly alertOctagon: 'ncAlertOctagon';
  readonly info: 'ncInfo';
  
  // Security & Privacy
  readonly lock: 'ncLock';
  readonly unlock: 'ncUnlock';
  readonly key: 'ncKey';
  readonly shield: 'ncShield';
  readonly shieldOff: 'ncShieldOff';
  readonly eye: 'ncEye';
  readonly eyeOff: 'ncEyeOff';
  
  // Authentication
  readonly logIn: 'ncLogIn';
  readonly logOut: 'ncLogOut';
  
  // Shapes & Symbols
  readonly circle: 'ncCircle';
  readonly square: 'ncSquare';
  readonly triangle: 'ncTriangle';
  readonly hexagon: 'ncHexagon';
  readonly octagon: 'ncOctagon';
  readonly star: 'ncStar';
  readonly heart: 'ncHeart';
  readonly target: 'ncTarget';
  readonly crosshair: 'ncCrosshair';
  
  // Tools & Utilities
  readonly tool: 'ncTool';
  readonly wrench: 'ncTool';
  readonly paintRoller: 'ncPaintRoller';
  readonly penTool: 'ncPenTool';
  readonly crop: 'ncCrop';
  readonly move: 'ncMove';
  
  // Size & View Controls
  readonly maximize: 'ncMaximize';
  readonly maximize2: 'ncMaximize2';
  readonly minimize: 'ncMinimize';
  readonly minimize2: 'ncMinimize2';
  readonly zoomIn: 'ncZoomIn';
  readonly zoomOut: 'ncZoomOut';
  
  // Rotation & Transform
  readonly rotateCw: 'ncRotateCw';
  readonly rotateCcw: 'ncRotateCcw';
  readonly refreshCw: 'ncRefreshCw';
  readonly refreshCcw: 'ncRefreshCcw';
  readonly refresh: 'ncRefreshCw';
  
  // Toggle & Switch
  readonly toggleLeft: 'ncToggleLeft';
  readonly toggleRight: 'ncToggleRight';
  
  // Links & Sharing
  readonly link: 'ncLink';
  readonly link2: 'ncLink2';
  readonly externalLink: 'ncExternalLink';
  readonly share: 'ncShare';
  readonly share2: 'ncShare2';
  readonly send: 'ncSend';
  
  // Business & Finance
  readonly briefcase: 'ncBriefcase';
  readonly dollarSign: 'ncDollarSign';
  readonly creditCard: 'ncCreditCard';
  readonly package: 'ncPackage';
  readonly box: 'ncBox';
  
  // Office & Productivity
  readonly clipboard: 'ncClipboard';
  readonly calendar: 'ncCalendar';
  readonly clock: 'ncClock';
  readonly bookmark: 'ncBookmark';
  readonly printer: 'ncPrinter';
  readonly inbox: 'ncInbox';
  
  // Development & Code
  readonly code: 'ncCode';
  readonly codeBlock: 'ncCodeBlock';
  readonly terminal: 'ncTerminal';
  readonly command: 'ncCommand';
  readonly gitBranch: 'ncGitBranch';
  readonly gitCommit: 'ncGitCommit';
  readonly gitPullRequest: 'ncGitPullRequest';
  
  // Geography & Location
  readonly globe: 'ncGlobe';
  readonly mapPin: 'ncMapPin';
  readonly navigation: 'ncNavigation';
  readonly navigation2: 'ncNavigation2';
  readonly compass: 'ncCompass';
  
  // Emotions & Reactions
  readonly smile: 'ncSmile';
  readonly frown: 'ncFrown';
  readonly thumbsUp: 'ncThumbsUp';
  readonly thumbsDown: 'ncThumbsDown';
  
  // Energy & Power
  readonly power: 'ncPower';
  readonly battery: 'ncBattery';
  readonly batteryCharging: 'ncBatteryCharging';
  readonly zap: 'ncZap';
  readonly zapOff: 'ncZapOff';
  
  // Nature & Elements
  readonly droplet: 'ncDroplet';
  readonly moon: 'ncMoon';
  
  // Entertainment & Media
  readonly disc: 'ncDisc';
  readonly film: 'ncFilm';
  readonly radio: 'ncRadio';
  
  // Learning & Knowledge
  readonly book: 'ncBook';
  readonly bookOpen: 'ncBookOpen';
  
  // Symbols & Characters
  readonly hash: 'ncHash';
  readonly atSign: 'ncAtSign';
  readonly percent: 'ncPercent';
  readonly slash: 'ncSlash';
  
  // Organization & Structure
  readonly layers: 'ncLayers';
  readonly flag: 'ncFlag';
  readonly award: 'ncAward';
  
  // Interface Elements
  readonly loader: 'ncLoader';
  readonly mousePointer: 'ncMousePointer';
  readonly image: 'ncImage';
  readonly paperclip: 'ncPaperclip';
  readonly pocket: 'ncPocket';
  
  // Special/Unique
  readonly autoAwesome: 'ncAutoAwesome';
  readonly magic: 'ncAutoAwesome';
  readonly ai: 'ncAutoAwesome';
  readonly rss: 'ncRss';
  readonly webhook: 'ncWebhook';
  readonly megaphone: 'ncMegaPhoneDuo';
  readonly conditions: 'ncConditions';
  readonly integration: 'ncIntegrationDuo';
  readonly base: 'ncBaseOutline';
  readonly baseDuo: 'ncBaseOutlineDuo';
  
  // Social Media & Platforms
  readonly github: 'ncGithub';
  readonly gitlab: 'ncGitlab';
  readonly instagram: 'ncInstagram';
  readonly linkedin: 'ncLinkedin';
  readonly youtube: 'ncYoutube';
  readonly chrome: 'ncChrome';
  
  // Logo Icons - AI & Tools
  readonly openai: 'ncLogoOpenAi';
  readonly claude: 'ncLogoClaude';
  readonly gemini: 'ncLogoGeminiAi';
  readonly groq: 'ncLogoGroqAi';
  readonly ollama: 'ncLogoOllama';
  
  // Logo Icons - Communication
  readonly slack: 'ncLogoSlack';
  readonly discord: 'ncLogoDiscord';
  readonly teams: 'ncLogoTeams';
  readonly telegram: 'ncLogoTelegram';
  readonly whatsapp: 'ncLogoWhatsapp';
  readonly twitter: 'ncLogoTwitter';
  readonly facebook: 'ncLogoFacebook';
  
  // Logo Icons - Productivity
  readonly gmail: 'ncLogoGmail';
  readonly outlook: 'ncLogoOutlook';
  readonly googleDrive: 'ncLogoGoogleDrive';
  readonly dropbox: 'ncLogoDropbox';
  readonly boxLogo: 'ncLogoBoxLogo';
  
  // Logo Icons - Project Management
  readonly asana: 'ncLogoAsana';
  readonly jira: 'ncLogoJira';
  readonly trello: 'ncLogoTrello';
  readonly miro: 'ncLogoMiro';
  
  // Logo Icons - Design & Development
  readonly figma: 'ncLogoFigma';
  readonly framer: 'ncLogoFramer';
  readonly bitbucket: 'ncLogoBitbucket';
  
  // Logo Icons - Business & CRM
  readonly salesforce: 'ncLogoSalesforce';
  readonly hubspot: 'ncLogoHubspot';
  readonly pipedrive: 'ncLogoPipedrive';
  readonly zoho: 'ncLogoZoho';
  readonly dynamics: 'ncLogoMsDynamics';
  
  // Logo Icons - HR & Recruiting
  readonly greenhouse: 'ncLogoGreenhouse';
  readonly lever: 'ncLogoLever';
  readonly workday: 'ncLogoWorkday';
  
  // Logo Icons - Support & Service
  readonly zendesk: 'ncLogoZendesk';
  readonly freshdesk: 'ncLogoFreshdesk';
  readonly intercom: 'ncLogoIntercom';
  
  // Logo Icons - Marketing & Analytics
  readonly mailchimp: 'ncLogoMailchimp';
  readonly surveymonkey: 'ncLogoSurveyMonkey';
  readonly typeform: 'ncLogoTypeform';
  
  // Logo Icons - Finance & Payments
  readonly stripe: 'ncLogoStripe';
  readonly quickbooks: 'ncLogoQuickbooks';
  
  // Logo Icons - Communication & APIs
  readonly twilio: 'ncLogoTwilio';
  
  // Logo Icons - Entertainment
  readonly twitch: 'ncLogoTwitch';
}

/**
 * Creates a script step with the given configuration.
 * Supports both string title and full configuration object.
 * 
 * @param config - Either a string title or full configuration object
 * @returns The step ID that was created
 * 
 * @example
 * // Simple step
 * workflow.step("Process Data");
 * 
 * // Step with full configuration
 * script.step({
 *   title: "AI Processing",
 *   description: "Running AI analysis on data",
 *   icon: workflow.icons.openai,
 *   color: workflow.colors.blue
 * });
 */
declare function step(config: string | ScriptStepConfig): string;

/**
 * Clears all currently active script steps.
 * Use this to reset the script display.
 * 
 * @example
 * script.clear();
 */
declare function clear(): void;

interface EmailAttachment {
  /** Name that will be displayed to the recipient. Unicode is allowed. */
  filename?: string;
  /** Contents of the file */
  content?: string | Buffer;
  /** HTTP(S) URL that should be fetched and attached */
  href?: string;
  /** Explicit MIME type. Defaults to the type inferred from filename */
  contentType?: string;
  /** 'inline' or 'attachment'. Defaults to 'attachment' */
  contentDisposition?: 'inline' | 'attachment';
  /** Content‑ID for embedding the attachment inline in the HTML body */
  cid?: string;
  /** Encoding applied when content is a string (e.g. 'base64', 'hex') */
  encoding?: string;
}

interface NocoDbFile {
  /** File URL. The file must be an attachment in this base. */
  url?: string;
  /** Storage path, on local storage. The file must be an attachment in this base. */
  path?: string;
  /** File title/name */
  title: string;
  /** MIME type of the file */
  mimetype: string;
  /** File size in bytes */
  size: number;
  /** Signed URL (ignored for email attachments) */
  signedUrl?: string;
  /** Thumbnails object (ignored for email attachments) */
  thumbnails?: {
    tiny: {
      signedPath: string | never
      signedUrl: string | never
    },
    small: {
      signedPath: string | never
      signedUrl: string | never
    },
    card_cover: {
      signedPath: string | never
      signedUrl: string | never
    },
  } | never
}

interface EmailOptions {
  /** Recipient email address(es) */
  to: string | string[];
  /** Email subject line */
  subject: string;
  /** HTML content of the email */
  html?: string;
  /** Plain text content of the email */
  text?: string;
  /** Email attachments - supports both standard email attachments and AirDB file objects */
  attachments?: Array<EmailAttachment | NocoDbFile>;
  /** CC recipient email address(es) */
  cc?: string[];
  /** BCC recipient email address(es) */
  bcc?: string[];
}

interface EmailResult {
  /** Whether the email was successfully sent */
  success: boolean;
}

/**
 * Send an email from the script.
 * 
 * @param options - Email configuration options
 * @returns Promise that resolves to email send result
 * 
 * @example
 * \`\`\`javascript
 * // Send HTML email
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Hello World',
 *   html: '<h1>Welcome!</h1><p>Thanks for signing up.</p>'
 * });
 * 
 * // Send to multiple recipients
 * await script.email({
 *   to: ['user1@example.com', 'user2@example.com'],
 *   subject: 'Team Update',
 *   text: 'Here is the latest team update...'
 * });
 * 
 * // Send with attachments
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Files Attached',
 *   html: '<p>Please find the attached files.</p>',
 *   attachments: [
 *     // Standard email attachment
 *     {
 *       filename: 'report.pdf',
 *       href: 'https://example.com/report.pdf',
 *       contentType: 'application/pdf'
 *     },
 *     // Files from an Attachment field in this base
 *     ...record.getCellValue('Documents'),
 *     // Direct content attachment
 *     {
 *       filename: 'data.txt',
 *       content: 'Hello World',
 *       contentType: 'text/plain'
 *     }
 *   ]
 * });
 * \`\`\`
 */
declare function email(options: EmailOptions): Promise<EmailResult>;

/**
 * Script Steps API for creating visual steps with icons and colors.
 * Email API for sending emails from scripts.
 * 
 * @example
 * // Simple step
 * script.step("Process Data");
 * 
 * // Step with icon and color
 * script.step({
 *   title: "AI Processing",
 *   icon: script.icons.openai,
 *   color: script.colors.blue
 * });
 * 
 * // Clear all steps
 * script.clear();
 *
 * // Send email
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Hello World',
 *   text: '<strong>It works!</strong>'
 * });
 */
declare const script: {
  step: typeof step;
  clear: typeof clear;
  colors: ScriptColors;
  icons: ScriptIcons;
  email: typeof email;
};


/**
 * Configuration options for button inputs
 * @template T The type of value that the button will return when selected
 */
declare interface ButtonOption<T = string> {
   /**
    * The label to display on the button
    */
    label: string;
    
    /**
     * The value to return when the button is selected
     */
    
    value?: T;
    
    /**
     * The variant of the button
     * @default "default"
     * Possible values: "default", "danger", "primary", "secondary"
     */
    variant?: "default" | "danger" | "primary" | "secondary";
}

/**
* Raw binary data object
*/
declare interface NcBlob {
 /** Size in bytes */
 readonly size: number;
 
 /** MIME type */
 readonly type: string;
 
 /** Extract portion of blob data */
 slice(start?: number, end?: number, contentType?: string): Blob;
}

/**
* File system file object
* @extends NcBlob
*/
declare interface NcFile extends NcBlob {
 /** Last modified timestamp */
 readonly lastModified: number;
 
 /** File name with extension */
 readonly name: string;
}

interface RemoteFetchResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: {
    url: string;
    method: string;
    headers: Record<string, string>;
    data: any;
  };
  error?: {
    message: string;
    code?: string;
    name: string;
    stack?: string;
  };
}

declare function remoteFetchAsync<T = any>(
  url: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'
    headers?: Record<string, string>
    body?: string | null
  },
): Promise<RemoteFetchResponse<T>>

declare const output: {
  text: (message: string | number | boolean | null, type?: 'log' | 'error' | 'warning') => void
  markdown: (content: string) => void
  table: (data: any[] | object) => void
  clear: () => void
  inspect: (data: unknown) => void
}

declare interface Collaborator {
  /**
   * The user ID of the collaborator.
   */
  readonly id: string

  /**
   * The name of the collaborator. Could be \`null\` if the user's account doesn't yet have a name.
   */
  readonly name: string

  /**
   * The email address of the user collaborator
   */
  readonly email: string
}

declare interface airDBRecord {
  /**
   * The unique identifier for this record.
   * For single primary key tables, this is the primary key value.
   * For composite primary keys, this is the concatenated values with "___" separator.
   */
  readonly id: string

  /**
   * The primary display value for this record.
   * Returns undefined if no primary value field is configured.
   */
  readonly name: string

  /**
   * Gets a specific cell value in this record.
   * The value format depends on the field type.
   *
   * @param fieldOrIdOrName - The field ID or name or Field to get the value for
   * @throws {Error} If the field is not found or not included in the query
   */
  getCellValue(fieldOrIdOrName: Field | string): any
  /**
   * Gets a specific cell value in this record, formatted as a string.
   * Special handling is provided for:
   * - User fields (returns display_name or email)
   * - Button fields (returns label)
   * - Other object values (returns toString())
   *
   * @param fieldOrIdOrName - The field ID or name to get the value for
   * @returns Empty string if value is null/undefined, string representation otherwise
   * @throws {Error} If the field is not found or not included in the query
   */
  getCellValueAsString(fieldOrIdOrName: Field | string): string
}

/**
 * Result set from a record query
 */
declare interface RecordQueryResult {
  /**
   * Array of record IDs in this result set
   */
  readonly recordIds: ReadonlyArray<string>

  /**
   * Array of records in this result set
   */
  readonly records: ReadonlyArray<airDBRecord>

  /**
   * Whether there are more records available to load
   */
  readonly hasMoreRecords: boolean

  /**
   * Get a specific record from the result set by ID
   *
   * @param recordId - ID of the record to retrieve
   * @throws {Error} If record is not found in the result set
   */
  getRecord(recordId: string): airDBRecord

  /**
   * Load the next page of records if available
   *
   * @returns Promise resolving to updated RecordQueryResult, or null if no more records
   */
  loadMoreRecords(): Promise<RecordQueryResult | null>
}

enum UITypes {
  ID = 'ID',
  LinkToAnotherRecord = 'LinkToAnotherRecord',
  ForeignKey = 'ForeignKey',
  Lookup = 'Lookup',
  SingleLineText = 'SingleLineText',
  LongText = 'LongText',
  Attachment = 'Attachment',
  Checkbox = 'Checkbox',
  MultiSelect = 'MultiSelect',
  SingleSelect = 'SingleSelect',
  Date = 'Date',
  Year = 'Year',
  Time = 'Time',
  PhoneNumber = 'PhoneNumber',
  GeoData = 'GeoData',
  Email = 'Email',
  URL = 'URL',
  Number = 'Number',
  Decimal = 'Decimal',
  Currency = 'Currency',
  Percent = 'Percent',
  Duration = 'Duration',
  Rating = 'Rating',
  Formula = 'Formula',
  Rollup = 'Rollup',
  DateTime = 'DateTime',
  CreatedTime = 'CreatedTime',
  LastModifiedTime = 'LastModifiedTime',
  Geometry = 'Geometry',
  JSON = 'JSON',
  SpecificDBType = 'SpecificDBType',
  Barcode = 'Barcode',
  QrCode = 'QrCode',
  Button = 'Button',
  Links = 'Links',
  User = 'User',
  CreatedBy = 'CreatedBy',
  LastModifiedBy = 'LastModifiedBy',
  Order = 'Order',
  UUID = 'UUID',
  Colour = 'Colour',
  AutoNumber = 'AutoNumber',
}

/**
 * Type definition for field options when creating or updating fields
 */

declare type FieldOptionsWriteFormat<FieldTypeT extends UITypes> = FieldTypeT extends UITypes.Checkbox
  ? {
      /**
       * Icon to display for the checkbox
       */
      icon: 'square' | 'circle-check' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'

      /**
       * Color of the checkbox when checked
       */
      color: string
    }
  : FieldTypeT extends UITypes.MultiSelect | UITypes.SingleSelect
  ? {
      /**
       * Available choices for single select / multi select fields
       */
      choices: Array<{
        id?: string // Optional for new choices
        title: string
        color: string
      }>
    }
  : FieldTypeT extends UITypes.LongText
  ? {
      /**
       * Whether to enable rich text formatting
       */
      rich_text: boolean
      /**
       * Whether to enable AI text generation
       */
      ai: boolean
    }
  : FieldTypeT extends UITypes.Number | UITypes.Decimal
  ? {
      /**
       * Thousand/decimal separator style.
       * - 'locale': use runtime locale
       * - 'none_period' / 'none_comma': no thousand grouping
       * - others: explicit thousand + decimal separators
       */
      separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'
      /**
       * @deprecated Use \`separator\` instead.
       * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
       * \`separator\` wins when both are set.
       */
      locale_string: boolean
    }
  : FieldTypeT extends UITypes.Currency
  ? {
      /**
       * Locale for currency formatting
       */
      locale: string
      /**
       * Currency code (e.g., 'USD')
       */
      code:
        | 'AED'
        | 'AFN'
        | 'ALL'
        | 'AMD'
        | 'ANG'
        | 'AOA'
        | 'ARS'
        | 'AUD'
        | 'AWG'
        | 'AZN'
        | 'BAM'
        | 'BBD'
        | 'BDT'
        | 'BGN'
        | 'BHD'
        | 'BIF'
        | 'BMD'
        | 'BND'
        | 'BOB'
        | 'BOV'
        | 'BRL'
        | 'BSD'
        | 'BTN'
        | 'BWP'
        | 'BYR'
        | 'BZD'
        | 'CAD'
        | 'CDF'
        | 'CHE'
        | 'CHF'
        | 'CHW'
        | 'CLF'
        | 'CLP'
        | 'CNY'
        | 'COP'
        | 'COU'
        | 'CRC'
        | 'CUP'
        | 'CVE'
        | 'CYP'
        | 'CZK'
        | 'DJF'
        | 'DKK'
        | 'DOP'
        | 'DZD'
        | 'EEK'
        | 'EGP'
        | 'ERN'
        | 'ETB'
        | 'EUR'
        | 'FJD'
        | 'FKP'
        | 'GBP'
        | 'GEL'
        | 'GHC'
        | 'GIP'
        | 'GMD'
        | 'GNF'
        | 'GTQ'
        | 'GYD'
        | 'HKD'
        | 'HNL'
        | 'HRK'
        | 'HTG'
        | 'HUF'
        | 'IDR'
        | 'ILS'
        | 'INR'
        | 'IQD'
        | 'IRR'
        | 'ISK'
        | 'JMD'
        | 'JOD'
        | 'JPY'
        | 'KES'
        | 'KGS'
        | 'KHR'
        | 'KMF'
        | 'KPW'
        | 'KRW'
        | 'KWD'
        | 'KYD'
        | 'KZT'
        | 'LAK'
        | 'LBP'
        | 'LKR'
        | 'LRD'
        | 'LSL'
        | 'LTL'
        | 'LVL'
        | 'LYD'
        | 'MAD'
        | 'MDL'
        | 'MGA'
        | 'MKD'
        | 'MMK'
        | 'MNT'
        | 'MOP'
        | 'MRO'
        | 'MTL'
        | 'MUR'
        | 'MVR'
        | 'MWK'
        | 'MXN'
        | 'MXV'
        | 'MYR'
        | 'MZN'
        | 'NAD'
        | 'NGN'
        | 'NIO'
        | 'NOK'
        | 'NPR'
        | 'NZD'
        | 'OMR'
        | 'PAB'
        | 'PEN'
        | 'PGK'
        | 'PHP'
        | 'PKR'
        | 'PLN'
        | 'PYG'
        | 'QAR'
        | 'ROL'
        | 'RON'
        | 'RSD'
        | 'RUB'
        | 'RWF'
        | 'SAR'
        | 'SBD'
        | 'SCR'
        | 'SDD'
        | 'SEK'
        | 'SGD'
        | 'SHP'
        | 'SIT'
        | 'SKK'
        | 'SLL'
        | 'SOS'
        | 'SRD'
        | 'STD'
        | 'SYP'
        | 'SZL'
        | 'THB'
        | 'TJS'
        | 'TMM'
        | 'TND'
        | 'TOP'
        | 'TRY'
        | 'TTD'
        | 'TWD'
        | 'TZS'
        | 'UAH'
        | 'UGX'
        | 'USD'
        | 'USN'
        | 'USS'
        | 'UYU'
        | 'UZS'
        | 'VEB'
        | 'VND'
        | 'VUV'
        | 'WST'
        | 'XAF'
        | 'XAG'
        | 'XAU'
        | 'XBA'
        | 'XBB'
        | 'XBC'
        | 'XBD'
        | 'XCD'
        | 'XDR'
        | 'XFO'
        | 'XFU'
        | 'XOF'
        | 'XPD'
        | 'XPF'
        | 'XPT'
        | 'XTS'
        | 'XXX'
        | 'YER'
        | 'ZAR'
        | 'ZMK'
        | 'ZWD'
    }
  : FieldTypeT extends UITypes.Duration
  ? {
      /**
       * Format configuration for duration
       */
      duration_format: 'h:mm' | 'h:mm:ss' | 'h:mm:ss.s' | 'h:mm:ss.ss' | 'h:mm:ss.sss'
    }
  : FieldTypeT extends UITypes.Rating
  ? {
      /**
       * Icon to display for rating
       */
      icon: 'star' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'
      /**
       * Maximum rating value (1-10)
       */
      max_value: number
      /**
       * Color of rating icons
       */
      color: string
    }
  : FieldTypeT extends UITypes.Date
  ? {
      /**
       * Date format string
       */
      date_format: string
    }
  : FieldTypeT extends UITypes.DateTime
  ? {
      /**
       * Date format string
       */
      date_format: string
      /**
       * Time format string
       */
      time_format: string
      /**
       * Whether to use 12-hour format
       */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
  : FieldTypeT extends UITypes.Time
  ? {
      /**
       * Whether to use 12-hour format
       */
      ['12hr_format']: boolean
    }
  : FieldTypeT extends UITypes.Email | UITypes.URL | UITypes.PhoneNumber
  ? {
      /**
       * Whether to validate user inputted data
       */
      validation: boolean
    }
  : FieldTypeT extends UITypes.Percent
  ? {
      /**
       * Whether to display as progress bar
       */
      show_as_progress: boolean
    }
  : FieldTypeT extends UITypes.Barcode
  ? {
      /**
       * Barcode format type
       */
      barcode_format:
        | 'CODE128'
        | 'upc'
        | 'EAN13'
        | 'EAN8'
        | 'EAN5'
        | 'EAN2'
        | 'CODE39'
        | 'ITF14'
        | 'MSI'
        | 'PHARMACODE'
        | 'CODABAR'
      /**
       * Field ID containing barcode value
       */
      barcode_value_field_id: string
    }
  : FieldTypeT extends UITypes.QrCode
  ? {
      /**
       * Field ID containing QR code value
       */
      qrcode_value_field_id: string
    }
  : FieldTypeT extends UITypes.Formula
  ? {
      /**
       * Formula expression
       */
      formula: string
      result:
        | {
            /**
             * Result format type
             */
            type:
              | UITypes.Decimal
              | UITypes.Currency
              | UITypes.Percent
              | UITypes.Rating
              | UITypes.Email
              | UITypes.URL
              | UITypes.PhoneNumber
              | UITypes.DateTime
              | UITypes.Date
              | UITypes.Time
              | UITypes.Checkbox
            /**
             * Format configuration for result
             */
            format: FieldOptionsWriteFormat<
              NonNullable<
                Extract<
                  typeof UITypes,
                  | UITypes.Decimal
                  | UITypes.Currency
                  | UITypes.Percent
                  | UITypes.Rating
                  | UITypes.Email
                  | UITypes.URL
                  | UITypes.PhoneNumber
                  | UITypes.DateTime
                  | UITypes.Date
                  | UITypes.Time
                  | UITypes.Checkbox
                >
              >
            >
          }
        | null
    }
  : FieldTypeT extends UITypes.Lookup
  ? {
      /**
       * Field to lookup in related table
       */
      related_table_lookup_field_id: string
      /**
       * Relation field to use
       */
      related_field_id: string
    }
  : FieldTypeT extends UITypes.Rollup
  ? {
      /**
       * Field to rollup from linked table
       */
      related_table_rollup_field_id: string
      /**
       * Rollup function to apply
       */
      rollup_function: 'min' | 'max' | 'sum' | 'avg' | 'count' | 'countAll' | 'countDistinct' | 'sumDistinct' | 'avgDistinct' | 'formula'
      /**
       * Formula over values when rollup_function is "formula"
       */
      formula?: string
      /**
       * Relation field to use
       */
      related_field_id: string
  }
  : FieldTypeT extends UITypes.Links
  ? {
      /**
       * Type of relation (e.g., 'mm' for many-to-many)
       * mm: Many-to-Many
       * hm: Has Many
       * oo: One-to-One
       * bt: Belongs To
       */
      relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
      /**
       * ID of related table
       */
      related_table_id: string
      /**
       * Optional view ID for limiting record selection
       */
      limit_record_selection_view_id?: string | null
    }
  : FieldTypeT extends UITypes.LinkToAnotherRecord
  ? {
      /**
       * Type of relation (e.g., 'mm' for many-to-many)
       * mm: Many-to-Many
       * hm: Has Many
       * oo: One-to-One
       * bt: Belongs To
       */
      relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
      /**
       * ID of related table
       */
      related_table_id: string
      /**
       * Optional view ID for limiting record selection
       */
      limit_record_selection_view_id?: string | null
    }
  : FieldTypeT extends UITypes.Button
  ? {
      /**
       * Button icon name
       */
      icon: string

      /**
       * Button label text
       */
      label: string

      /**
       * Button color theme
       */
      color: 'brand' | 'red' | 'green' | 'maroon' | 'blue' | 'yellow' | 'purple' | 'gray' | 'orange' | 'pink'

      /**
       * Button visual theme
       * - solid: Filled background with white text
       * - light: Light background with colored text
       * - text: No background, only colored text
       */
      theme: 'solid' | 'light' | 'text'
    } & (
      | {
          /**
           * URL type button that opens generated URL
           */
          type: 'url'
          /**
           * Formula to generate the URL
           * The Fields can be referenced in the formula using the format {field_name}
           */
          formula: string
          model?: never
          script_id?: never
          button_hook_id?: never
          integration_id?: never
        }
      | {
          /**
           * Script type button that executes a AirDB script
           */
          type: 'script'
          /**
           * ID of the script to execute
           */
          script_id: string
          formula?: never
          model?: never
          button_hook_id?: never
          integration_id?: never
        }
      | {
          /**
           * Webhook type button that calls configured webhook
           */
          type: 'webhook'
          /**
           * ID of the webhook to call
           */
          button_hook_id: string
          formula?: never
          model?: never
          script_id?: never
          integration_id?: never
        }
      | {
          /**
           * AI type button that generates cell values using AI
           */
          type: 'ai'
          /**
           * Model to use for AI generation
           */
          model: string
          /**
           * ID of the AI integration to use
           */
          integration_id: string

          /**
           * Prompt text for AI model
           * The Fields can be referenced in the prompt using the format {field_name}
           * Example: "Generate a description for the product {product_name}"
           */
          prompt: string
          
          /**
           * Output column IDs
           * IDs of columns where AI output should be stored
           */
          output_column_ids?: string

          script_id?: never
          button_hook_id?: never
        }
    )
  : FieldTypeT extends UITypes.User
  ? {
      /**
       * Whether multiple users can be selected
       */
      allow_multiple_users: boolean
    }
    : FieldTypeT extends UITypes.CreatedTime 
    ? {
      /**
      * Date format string
      */
      date_format: string
      /**
      * Time format string
      */
      time_format: string
      /**
      * Whether to use 12-hour format
      */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
    : FieldTypeT extends UITypes.LastModifiedTime
    ? {
      /**
      * Date format string
      */
      date_format: string
      /**
      * Time format string
      */
      time_format: string
      /**
      * Whether to use 12-hour format
      */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
  : FieldTypeT extends
      | UITypes.Order
      | UITypes.CreatedBy
      | UITypes.LastModifiedBy
      | UITypes.JSON
      | UITypes.SpecificDBType
      | UITypes.GeoData
      | UITypes.Geometry
      | UITypes.Attachment
      | UITypes.Year
      | UITypes.SingleLineText
      | UITypes.ID
      | UITypes.ForeignKey
  ? never
  : null

/**
 * Base interface that all field types extend.
 */
declare interface BaseField {
  /**
   * The unique identifier for the field.
   */
  readonly id: string

  /**
   * The name of the field as displayed in the UI.
   */
  readonly name: string

  /**
   * The type of the field as defined in UITypes enum.
   */
  readonly type: UITypes

  /**
   * Whether this is a system field (true) or user-defined field (false).
   */
  // readonly system: boolean

  /**
   * Whether this field is the primary key. Null if not applicable.
   */
   readonly primary_key: boolean | null

  /**
   * Whether this field is the primary value display field. Null if not applicable.
   */
   readonly primary_value: boolean | null
   
  /**
   * Whether this field is a system field
   */
   readonly is_system_field: boolean

  /**
   * Optional description of the field.
   */
  readonly description: string | null

  /**
   * Default value for the field if no value is provided.
   */
  readonly default_value: any

  /**
   * Configuration options specific to the field type.
   */
  readonly options: Record<string, any>
  
  /**
   * \`true\` if this field is computed, \`false\` otherwise. A field is "computed" if it's value is not
   * set by user input (e.g. autoNumber, formula, etc.).
   */
  readonly isComputed: boolean

  /**
   * Updates the options configuration for this field.
   *
   * @param options - New options configuration object. Structure depends on field type.
   * @returns Promise that resolves when update is complete
   */
  updateOptionsAsync(options: { [key: string]: unknown }): Promise<void>

  /**
   * Updates the description of this field.
   *
   * @param description - New description text, or null to remove description
   * @returns Promise that resolves when update is complete
   */
  updateDescriptionAsync(description: string | null): Promise<void>

  /**
   * Updates the display name of this field.
   *
   * @param name - New field name
   * @returns Promise that resolves when update is complete
   */
  updateNameAsync(name: string): Promise<void>
}

/**
 * Field type for primary key/ID columns.
 */
declare interface IDField extends BaseField {
  readonly type: UITypes.ID
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

/**
 * Field type for single line text input.
 */
declare interface SingleLineTextField extends BaseField {
  readonly type: UITypes.SingleLineText
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

/**
 * Field type for multi-line text input with optional rich text formatting.
 */
declare interface LongTextField extends BaseField {
  readonly type: UITypes.LongText
  readonly options: {
    /**
     * Whether rich text formatting is enabled.
     */
    rich_text: boolean
    /**
     * Whether AI text generation is enabled for this field.
     */
    ai: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.LongText>): Promise<void>
}

/**
 * Field type for multi-select dropdown input.
 */

declare interface MultiSelectField extends BaseField {
  readonly type: UITypes.MultiSelect
  readonly options: {
    /**
     * Available choices for multi select field.
     */
    choices: Array<{
      id?: string
      title: string
      color: string
    }>
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.MultiSelect>): Promise<void>
}

/**
 * Field type for single-select dropdown input.
 */

declare interface SingleSelectField extends BaseField {
  readonly type: UITypes.SingleSelect
  readonly options: {
    /**
     * Available choices for single select field.
     */
    choices: Array<{
      id?: string
      title: string
      color: string
    }>
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.SingleSelect>): Promise<void>
}

/**
 * Field type for Attachment Field.
 */
declare interface AttachmentField extends BaseField {
  readonly type: UITypes.Attachment
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface CheckboxField extends BaseField {
  readonly type: UITypes.Checkbox
  readonly options: {
    /**
     * Icon to display for the checkbox
     */
    icon: 'square' | 'circle-check' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'

    /**
     * Color of the checkbox when checked
     */
    color: string
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Checkbox>): Promise<void>
}

declare interface DateTimeField extends BaseField {
  readonly type: UITypes.DateTime
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.DateTime>): Promise<void>
}

declare interface DateField extends BaseField {
  readonly type: UITypes.Date
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Date>): Promise<void>
}

declare interface TimeField extends BaseField {
  readonly type: UITypes.Time
  readonly options: {
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Time>): Promise<void>
}

declare interface UrlField extends BaseField {
  readonly type: UITypes.URL
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.URL>): Promise<void>
}

declare interface PhoneNumberField extends BaseField {
  readonly type: UITypes.PhoneNumber
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.PhoneNumber>): Promise<void>
}

declare interface EmailField extends BaseField {
  readonly type: UITypes.Email
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Email>): Promise<void>
}

declare interface PercentField extends BaseField {
  readonly type: UITypes.Percent
  readonly options: {
    /**
     * Whether to display as progress bar
     */
    show_as_progress: boolean
  }
}

declare interface BarcodeField extends BaseField {
  readonly type: UITypes.Barcode
  readonly options: {
    /**
     * Barcode format type
     */
    barcode_format: 'CODE128' | 'upc' | 'EAN13' | 'EAN8' | 'EAN5' | 'EAN2' | 'CODE39' | 'ITF14' | 'MSI' | 'PHARMACODE' | 'CODABAR'
    /**
     * Field ID containing barcode value
     */
    barcode_value_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Barcode>): Promise<void>
}

declare interface QrCodeField extends BaseField {
  readonly type: UITypes.QrCode
  readonly options: {
    /**
     * Field ID containing QR code value
     */
    qrcode_value_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.QrCode>): Promise<void>
}

declare interface FormulaField extends BaseField {
  readonly type: UITypes.Formula
  readonly options: {
    /**
     * Formula expression
     */
    formula: string
    result:
      | {
          /**
           * Result format type
           */
          type:
            | UITypes.Decimal
            | UITypes.Currency
            | UITypes.Percent
            | UITypes.Rating
            | UITypes.Email
            | UITypes.URL
            | UITypes.PhoneNumber
            | UITypes.DateTime
            | UITypes.Date
            | UITypes.Time
            | UITypes.Checkbox
          /**
           * Format configuration for result
           */
           format: FieldOptionsWriteFormat<UITypes.Decimal | UITypes.Currency | UITypes.Percent | UITypes.Rating | UITypes.Email | UITypes.URL | UITypes.PhoneNumber | UITypes.DateTime | UITypes.Date | UITypes.Time | UITypes.Checkbox>

        }
      | null
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Formula>): Promise<void>
}

declare interface LookupField extends BaseField {
  readonly type: UITypes.Lookup
  readonly options: {
    /**
     * Field to lookup in related table
     */
    related_table_lookup_field_id: string
    /**
     * Relation field to use
     */
    related_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Lookup>): Promise<void>
}

declare interface RollupField extends BaseField {
  readonly type: UITypes.Rollup
  readonly options: {
    /**
     * Field to rollup from linked table
     */
    related_table_rollup_field_id: string
    /**
     * Rollup function to apply
     */
    rollup_function: 'min' | 'max' | 'sum' | 'avg' | 'count' | 'countAll' | 'countDistinct' | 'sumDistinct' | 'avgDistinct' | 'formula'
    /**
     * Formula over values when rollup_function is "formula"
     */
    formula?: string
    /**
     * Relation field to use
     */
    related_field_id: string

    /**
     * The field type the result behaves as for filters: a formula rollup's result type,
     * or Date/DateTime for min/max over a date field. Absent for a plain number.
     */
    result_type?: 'Number' | 'Decimal' | 'Date' | 'DateTime' | 'Checkbox' | 'Time' | 'SingleLineText'

    /**
     * The field type and options the value displays as, as the grid shows it:
     * a sum of a currency field is Currency, a count is Number, a max of a date is Date.
     */
    result?: { type: string; options: { [key: string]: unknown } }

    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean

    /**
     * Number of decimal places to display
     * Possible values 0 - 8
     */
     precision: number
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Rollup>): Promise<void>
}

declare interface LinksField extends BaseField {
  readonly type: UITypes.Links
  readonly options: {
    /**
     * Type of relation (e.g., 'mm' for many-to-many)
     * mm: Many-to-Many
     * hm: Has Many
     * oo: One-to-One
     * bt: Belongs To
     */
    relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
    /**
     * ID of related table
     */
    related_table_id: string
    /**
     * Optional view ID for limiting record selection
     */
    limit_record_selection_view_id?: string | null
  }

  updateOptionsAsync(options: never): Promise<void>
}

declare interface YearField extends BaseField {
  readonly type: UITypes.Year
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface GeoDataField extends BaseField {
  readonly type: UITypes.GeoData
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface NumberField extends BaseField {
  readonly type: UITypes.Number
  readonly options: {
    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Number>): Promise<void>
}

declare interface DecimalField extends BaseField {
  readonly type: UITypes.Decimal
  readonly options: {
    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean

    /**
     * Number of decimal places to display
     * Possible values 0 - 8
     */
     precision: number
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Decimal>): Promise<void>
}

declare interface CurrencyField extends BaseField {
  readonly type: UITypes.Currency
  readonly options: {
    /**
     * Locale for currency formatting
     */
    locale: string
    /**
     * Currency code (e.g., 'USD')
     */
    code:
      | 'AED'
      | 'AFN'
      | 'ALL'
      | 'AMD'
      | 'ANG'
      | 'AOA'
      | 'ARS'
      | 'AUD'
      | 'AWG'
      | 'AZN'
      | 'BAM'
      | 'BBD'
      | 'BDT'
      | 'BGN'
      | 'BHD'
      | 'BIF'
      | 'BMD'
      | 'BND'
      | 'BOB'
      | 'BOV'
      | 'BRL'
      | 'BSD'
      | 'BTN'
      | 'BWP'
      | 'BYR'
      | 'BZD'
      | 'CAD'
      | 'CDF'
      | 'CHE'
      | 'CHF'
      | 'CHW'
      | 'CLF'
      | 'CLP'
      | 'CNY'
      | 'COP'
      | 'COU'
      | 'CRC'
      | 'CUP'
      | 'CVE'
      | 'CYP'
      | 'CZK'
      | 'DJF'
      | 'DKK'
      | 'DOP'
      | 'DZD'
      | 'EEK'
      | 'EGP'
      | 'ERN'
      | 'ETB'
      | 'EUR'
      | 'FJD'
      | 'FKP'
      | 'GBP'
      | 'GEL'
      | 'GHC'
      | 'GIP'
      | 'GMD'
      | 'GNF'
      | 'GTQ'
      | 'GYD'
      | 'HKD'
      | 'HNL'
      | 'HRK'
      | 'HTG'
      | 'HUF'
      | 'IDR'
      | 'ILS'
      | 'INR'
      | 'IQD'
      | 'IRR'
      | 'ISK'
      | 'JMD'
      | 'JOD'
      | 'JPY'
      | 'KES'
      | 'KGS'
      | 'KHR'
      | 'KMF'
      | 'KPW'
      | 'KRW'
      | 'KWD'
      | 'KYD'
      | 'KZT'
      | 'LAK'
      | 'LBP'
      | 'LKR'
      | 'LRD'
      | 'LSL'
      | 'LTL'
      | 'LVL'
      | 'LYD'
      | 'MAD'
      | 'MDL'
      | 'MGA'
      | 'MKD'
      | 'MMK'
      | 'MNT'
      | 'MOP'
      | 'MRO'
      | 'MTL'
      | 'MUR'
      | 'MVR'
      | 'MWK'
      | 'MXN'
      | 'MXV'
      | 'MYR'
      | 'MZN'
      | 'NAD'
      | 'NGN'
      | 'NIO'
      | 'NOK'
      | 'NPR'
      | 'NZD'
      | 'OMR'
      | 'PAB'
      | 'PEN'
      | 'PGK'
      | 'PHP'
      | 'PKR'
      | 'PLN'
      | 'PYG'
      | 'QAR'
      | 'ROL'
      | 'RON'
      | 'RSD'
      | 'RUB'
      | 'RWF'
      | 'SAR'
      | 'SBD'
      | 'SCR'
      | 'SDD'
      | 'SEK'
      | 'SGD'
      | 'SHP'
      | 'SIT'
      | 'SKK'
      | 'SLL'
      | 'SOS'
      | 'SRD'
      | 'STD'
      | 'SYP'
      | 'SZL'
      | 'THB'
      | 'TJS'
      | 'TMM'
      | 'TND'
      | 'TOP'
      | 'TRY'
      | 'TTD'
      | 'TWD'
      | 'TZS'
      | 'UAH'
      | 'UGX'
      | 'USD'
      | 'USN'
      | 'USS'
      | 'UYU'
      | 'UZS'
      | 'VEB'
      | 'VND'
      | 'VUV'
      | 'WST'
      | 'XAF'
      | 'XAG'
      | 'XAU'
      | 'XBA'
      | 'XBB'
      | 'XBC'
      | 'XBD'
      | 'XCD'
      | 'XDR'
      | 'XFO'
      | 'XFU'
      | 'XOF'
      | 'XPD'
      | 'XPF'
      | 'XPT'
      | 'XTS'
      | 'XXX'
      | 'YER'
      | 'ZAR'
      | 'ZMK'
      | 'ZWD'
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Currency>): Promise<void>
}

declare interface DurationField extends BaseField {
  readonly type: UITypes.Duration
  readonly options: {
    /**
     * Format configuration for duration
     */
    duration_format: 'h:mm' | 'h:mm:ss' | 'h:mm:ss.s' | 'h:mm:ss.ss' | 'h:mm:ss.sss'
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Duration>): Promise<void>
}

declare interface RatingField extends BaseField {
  readonly type: UITypes.Rating
  readonly options: {
    /**
     * Icon to display for rating
     */
    icon: 'star' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'
    /**
     * Maximum rating value (1-10)
     */
    max_value: number
    /**
     * Color of rating icons
     */
    color: string
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Rating>): Promise<void>
}

declare interface CreatedTimeField extends BaseField {
  readonly type: UITypes.CreatedTime  
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.CreatedTime>): Promise<void>
}

declare interface LastModifiedTimeField extends BaseField {
  readonly type: UITypes.LastModifiedTime
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.LastModifiedTime>): Promise<void>
}

declare interface LastModifiedByField extends BaseField {
  readonly type: UITypes.LastModifiedBy
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface CreatedByField extends BaseField {
  readonly type: UITypes.CreatedBy
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface UserField extends BaseField {
  readonly type: UITypes.User
  readonly options: {
    /**
     * Whether multiple users can be selected
     */
    allow_multiple_users: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.User>): Promise<void>
}

declare interface GeometryField extends BaseField {
  readonly type: UITypes.Geometry

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface JsonField extends BaseField {
  readonly type: UITypes.JSON

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface OrderField extends BaseField {
  readonly type: UITypes.Order

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface UUIDField extends BaseField {
  readonly type: UITypes.UUID

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ColourField extends BaseField {
  readonly type: UITypes.Colour

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface AutoNumberField extends BaseField {
  readonly type: UITypes.AutoNumber

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ButtonField extends BaseField {
  readonly type: UITypes.Button

  readonly options: {
    /**
     * Button icon name
     */
    icon: string

    /**
     * Button label text
     */
    label: string

    /**
     * Button color theme
     */
    color: 'brand' | 'red' | 'green' | 'maroon' | 'blue' | 'yellow' | 'purple' | 'gray' | 'orange' | 'pink'

    /**
     * Button visual theme
     * - solid: Filled background with white text
     * - light: Light background with colored text
     * - text: No background, only colored text
     */
    theme: 'solid' | 'light' | 'text'
  } & (
    | {
        /**
         * URL type button that opens generated URL
         */
        type: 'url'
        /**
         * Formula to generate the URL
         * The Fields can be referenced in the formula using the format {field_name}
         */
        formula: string
        model?: never
        script_id?: never
        button_hook_id?: never
        integration_id?: never
      }
    | {
        /**
         * Script type button that executes a AirDB script
         */
        type: 'script'
        /**
         * ID of the script to execute
         */
        script_id: string
        formula?: never
        model?: never
        button_hook_id?: never
        integration_id?: never
      }
    | {
        /**
         * Webhook type button that calls configured webhook
         */
        type: 'webhook'
        /**
         * ID of the webhook to call
         */
        button_hook_id: string
        formula?: never
        model?: never
        script_id?: never
        integration_id?: never
      }
    | {
        /**
         * AI type button that generates cell values using AI
         */
        type: 'ai'
        /**
         * Model to use for AI generation
         */
        model: string
        /**
         * ID of the AI integration to use
         */
        integration_id: string

        /**
         * Prompt text for AI model
         * The Fields can be referenced in the prompt using the format {field_name}
         * Example: "Generate a description for the product {product_name}"
         */
        formula: string

        script_id?: never
        button_hook_id?: never
      }
  )

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ForeignKeyField extends BaseField {
  readonly type: UITypes.ForeignKey

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface LinkToAnotherRecordField extends BaseField {
  readonly type: UITypes.LinkToAnotherRecord

  readonly options: {
    /**
     * Type of relation (e.g., 'mm' for many-to-many)
     * mm: Many-to-Many
     * hm: Has Many
     * oo: One-to-One
     * bt: Belongs To
     */
    relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
    /**
     * ID of related table
     */
    related_table_id: string
    /**
     * Optional view ID for limiting record selection
     */
    limit_record_selection_view_id?: string | null
  }

  updateOptionsAsync(options: never): Promise<void>
}

declare interface SpecificDBTypeField extends BaseField {
  readonly type: UITypes.SpecificDBType

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare type Field =
  | IDField
  | SingleLineTextField
  | LongTextField
  | MultiSelectField
  | SingleSelectField
  | AttachmentField
  | CheckboxField
  | DateTimeField
  | DateField
  | TimeField
  | UrlField
  | PhoneNumberField
  | EmailField
  | PercentField
  | BarcodeField
  | QrCodeField
  | FormulaField
  | LookupField
  | RollupField
  | LinksField
  | YearField
  | GeoDataField
  | DecimalField
  | NumberField
  | CurrencyField
  | DurationField
  | RatingField
  | CreatedByField
  | LastModifiedByField
  | CreatedTimeField
  | LastModifiedTimeField
  | UserField
  | GeometryField
  | JsonField
  | OrderField
  | UUIDField
  | ColourField
  | AutoNumberField
  | LinkToAnotherRecordField
  | ButtonField
  | ForeignKeyField
  | SpecificDBTypeField

declare interface View {
  /**
   * The unique ID of this view.
   */
  readonly id: string
  /**
   * The name of the view.
   */
  readonly name: string
  /**
   * Description of the view, if any.
   */
  readonly description: string | null
  /**
   * The type of the view, such as Grid, Calendar, or Kanban.
   */
  readonly type: 'grid' | 'form' | 'calendar' | 'gallery' | 'kanban' | 'map' | 'timeline' | 'gantt' | 'list'

  /**
   * Select records from the view. This action is asynchronous.
   * The view's filters apply, and only the fields the view shows are returned, even
   * when named in fields. Use table.selectRecordAsync to read a field the view hides.
   *
   * @param options - Query options including fields, sorts, and pagination
   */
  selectRecordsAsync(options?: {
    /**
     * Fields to include in results
     */
    fields?: ReadonlyArray<Field | string>
    /**
     * Sort specifications
     */
    sorts?: ReadonlyArray<{
      field: Field | string
      direction: 'asc' | 'desc'
    }>
    /**
     * Specific record IDs to fetch
     */
    recordIds?: ReadonlyArray<string | number>
    /**
     * Maximum records to return (default: 50)
     */
    pageSize?: number
    /**
     * Page number (default: 1)
     */
    page?: number
    /**
     * where filter expression
     */
    where?: string
    /**
     * Structured filter, ANDed with \`where\`. Field names are quoted for you.
     * @example { group_operator: 'OR', filters: [{ field: 'Status', operator: 'eq', value: 'Done' }, { field: 'Due', operator: 'isWithin', sub_operator: 'pastWeek' }] }
     */
    filter?: NcFilter
  }): Promise<RecordQueryResult>

  /**
   * Select a single record from the view. This action is asynchronous.
   * The view's filters apply, and only the fields the view shows are returned, even
   * when named in fields. Use table.selectRecordAsync to read a field the view hides.
   *
   * @param recordId - ID of the record to fetch
   * @param options - Options for selecting fields
   */
  selectRecordAsync(
    recordId: any,
    options?: {
      fields?: ReadonlyArray<Field | string>
    },
  ): Promise<airDBRecord | null>
}

declare interface Table {
  /**
   * The unique ID of this table.
   */
  readonly id: string

  /**
   * The name of the table.
   */
  readonly name: string

  /**
   * The description of this table, if it has one.
   */
  readonly description: string | null

  /**
   * The fields in this table.
   */
  readonly fields: ReadonlyArray<Field>

  /**
   * The views in this table.
   */
  readonly views: ReadonlyArray<View>

  /**
   * Get a field in the table by its id or name.
   */
  getField(idOrName: string): Field | undefined

  /**
   * Get a view in the table by its id or name.
   */
  getView(idOrName: string): View | undefined
  
 /**
  * Creates a new field in the table.
  * 
  * @param options Configuration for the new field
  * @returns Promise resolving to the newly created Field
  */
  createFieldAsync<T extends UITypes>(options: {
    /**
     * The name for the new field
     */
     name: string;
  
    /**
     * The type of field to create
     */
    type: T;
  
    /**
     * Optional description for the field
     */
     description?: string | null;
  
    /**
     * Optional default value for the field
     */
     default_value?: any;
  
    /**
     * Type-specific options for the field
     */
    options?: FieldOptionsWriteFormat<T>;
  }): Promise<Field>;

  /**
   * Select records from the table. This action is asynchronous.
   * Always includes primary key and primary value fields in results.
   */
  selectRecordsAsync(options?: {
    /**
     * Fields to include in results
     */
    fields?: ReadonlyArray<Field | string>
    /**
     * Sort specifications
     */
    sorts?: ReadonlyArray<{
      field: Field | string
      direction: 'asc' | 'desc'
    }>
    /**
     * Specific record IDs to fetch
     */
    recordIds?: ReadonlyArray<string | number>
    /**
     * Maximum records to return (default: 50)
     */
    pageSize?: number
    /**
     * Page number (default: 1)
     */
    page?: number
    /**
     * where filter expression
     */
    where?: string
    /**
     * Structured filter, ANDed with \`where\`. Field names are quoted for you.
     * @example { group_operator: 'OR', filters: [{ field: 'Status', operator: 'eq', value: 'Done' }, { field: 'Due', operator: 'isWithin', sub_operator: 'pastWeek' }] }
     */
    filter?: NcFilter
  }): Promise<RecordQueryResult>

  /**
   * Select a single record from the table. This action is asynchronous.
   * Always includes primary key and primary value fields in results.
   */
  selectRecordAsync(
    recordId: any,
    options?: {
      fields?: ReadonlyArray<Field | string>
    },
  ): Promise<airDBRecord | null>

  /**
   * Creates a new record with the specified field values.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * @param data - airDBRecord data with field values
   * @returns ID of created record
   */
  createRecordAsync(data: { [key: string]: unknown }): Promise<string>

  /**
   * Creates any number of records with the specified field values.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * Records are sent 10 per request, in order. Batches are not atomic together:
   * if one fails, \`error.details.completedIds\` lists the records already created.
   *
   * @param data - Array of record data with field values
   * @returns Array of created record IDs
   */
  createRecordsAsync(data: Array<{ fields: { [key: string]: unknown } }>): Promise<string[]>

  /**
   * Updates field values for a record.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * @param recordOrRecordId - ID of record to update
   * @param data - New field values
   * @returns The record as saved, or \`null\` if it is not readable afterwards
   */
  updateRecordAsync(recordOrRecordId: airDBRecord | any, data: { [key: string]: unknown }): Promise<airDBRecord | null>

  /**
   * Updates field values for any number of records.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * Records are sent 10 per request, in order. Batches are not atomic together:
   * if one fails, \`error.details.completedIds\` lists the records already updated.
   *
   * @param records - Array of record updates
   * @returns The records as saved
   */
  updateRecordsAsync(records: Array<{id: string | airDBRecord; fields: {[key: string]: unknown}}>): Promise<airDBRecord[]>;

  /**
   * Delete any number of records, 10 per request.
   * Batches are not atomic together: if one fails,
   * \`error.details.completedIds\` lists the records already deleted.
   * This action is asynchronous.
   *
   * @param records - Array of ids or records
   */
  deleteRecordsAsync(records: Array<string | airDBRecord>): Promise<void>;

  /**
   * Triggers an action for specified rows using a Button field.
   * This is useful for bulk processing button actions (such as AI generation) programmatically.
   * This action is asynchronous.
   *
   * @param params - Action parameters
   * @param params.rowIds - Array of record IDs to process (max 25)
   * @param params.columnId - ID of the Button field to trigger
   * @returns Array of updated records
   */
  generateRowsAsync(params: { rowIds: string[]; columnId: string }): Promise<airDBRecord[]>;

    /**
   * Delete a record.
   * This action is asynchronous.
   *
   * @param recordIdOrRecord - Id or Record
   */
  deleteRecordAsync(recordIdOrRecord: string | airDBRecord): Promise<void>;
}

/**
 * Interface representing the current context within AirDB.
 * Provides information about active selections and context.
 */
declare interface Cursor {
  /**
   * The ID of the currently active base.
   * This is always available as scripts run within a base context.
   */
  readonly activeBaseId: string

  /**
   * The ID of the currently active table, if any.
   * Will be null if not executed as actions in a button.
   */
  readonly activeTableId: string | null

  /**
   * The ID of the currently active view, if any.
   * Will be null if not executed as actions in a button.
   */
  readonly activeViewId: string | null

  /**
   * The currently selected row data, if any.
   * Will be null if not executed as actions in a button.
   */
  readonly row: airDBRecord | null
}

/**
 * Global cursor object providing access to the current AirDB context.
 * Use this to determine the active base, table, view, and row when scripts run.
 */
declare let cursor: Cursor

/**
 * Interface representing the current user executing the script.
 */
 
declare let session : {
/**
 * The collaborator object representing the current user.
 */
 readonly currentUser: Collaborator
 }
 
 /**
 * Updates the progress state for different elements in the grid.
 * 
 * @description
 * This function provides a way to update progress indicators at different levels:
 * - Table level: Updates progress for the entire table
 * - Row level: Updates progress for a specific row
 * - Cell level: Updates progress for a specific cell
 * 
 * @example
 * // Update table progress
 * updateProgress('table', { progress: 50, message: 'Processing...' });
 * 
 * // Update row progress
 * updateProgress('row', { 
 *   rowId: 'row-1', 
 *   progress: 75, 
 *   message: 'Validating...' 
 * });
 * 
 * // Update cell progress
 * updateProgress('cell', {
 *   rowId: 'row-1',
 *   cellId: 'cell-1',
 *   progress: 90,
 *   message: 'Loading...',
 *   icon: 'spinner'
 * });
 */

/**
 * Updates progress at the table level.
 * @param type - Must be 'table'
 * @param data.progress - Progress value between 0 and 100
 * @param [data.message] - Optional status message to display
 */
declare function updateProgress(
  type: 'table',
  data: { progress: number; message?: string }
): void;

/**
 * Updates progress for a specific row.
 * @param type - Must be 'row'
 * @param data.rowId - Unique identifier for the target row
 * @param data.progress - Progress value between 0 and 100
 * @param [data.message] - Optional status message to display
 */
declare function updateProgress(
  type: 'row',
  data: { rowId: string; progress: number; message?: string }
): void;

/**
 * Updates progress for a specific cell.
 * @param type - Must be 'cell'
 * @param data.rowId - Unique identifier for the parent row
 * @param data.cellId - Unique identifier for the target cell
 * @param data.progress - Progress value between 0 and 100
 * @param [data.message] - Optional status message to display
 * @param [data.icon] - Optional icon identifier to display
 */
declare function updateProgress(
  type: 'cell',
  data: { rowId: string; cellId: string; progress: number; message?: string; icon?: string }
): void;

/**
 * Resets progress states back to their initial values.
 * 
 * @description
 * This function provides a way to reset progress indicators at different levels:
 * - Table level: Resets progress for the entire table
 * - Row level: Resets progress for a specific row
 * - Cell level: Resets progress for a specific cell
 * 
 * @example
 * // Reset table progress
 * resetProgress('table');
 * 
 * // Reset row progress
 * resetProgress('row', { rowId: 'row-1' });
 * 
 * // Reset cell progress
 * resetProgress('cell', { rowId: 'row-1', cellId: 'cell-1' });
 */

/**
 * Resets progress at the table level.
 * @param type - Must be 'table'
 * @param [data] - Optional empty object for consistent API signatures
 */
declare function resetProgress(
  type: 'table',
  data?: Record<string, never>
): void;

/**
 * Resets progress for a specific row.
 * @param type - Must be 'row'
 * @param data.rowId - Unique identifier for the target row
 */
declare function resetProgress(
  type: 'row',
  data: { rowId: string }
): void;

/**
 * Resets progress for a specific cell.
 * @param type - Must be 'cell'
 * @param data.rowId - Unique identifier for the parent row
 * @param data.cellId - Unique identifier for the target cell
 */
declare function resetProgress(
  type: 'cell',
  data: { rowId: string; cellId: string }
): void;


/**
 * Collection of view-related actions for managing view state.
 */
declare const viewActions: {
  /**
   * Reloads the entire view, refreshing all data.
   * @returns A promise that resolves when the view reload is complete
   */
  reloadView: () => Promise<void>;

  /**
   * Reloads a specific row's data.
   * @param rowId - Unique identifier for the target row
   * @returns A promise that resolves when the row reload is complete
   */
  reloadRow: (rowId: string) => Promise<void>;
};


declare interface ConfigItem {
  readonly type: 'table' | 'field' | 'view' | 'text' | 'number' | 'select'
  readonly key: string
}

`;initalCodeForWorkflow=`
declare let console: {
  log(...args: Array<unknown>): void
  warn(...args: Array<unknown>): void
  error(...args: Array<unknown>): void
}

interface EmailAttachment {
  /** Name that will be displayed to the recipient. Unicode is allowed. */
  filename?: string;
  /** Contents of the file */
  content?: string | Buffer;
  /** HTTP(S) URL that should be fetched and attached */
  href?: string;
  /** Custom HTTP headers for href, for example { authorization: 'Bearer …' } */
  httpHeaders?: object;
  /** Explicit MIME type. Defaults to the type inferred from filename */
  contentType?: string;
  /** Content‑Disposition header. Defaults to 'attachment' */
  contentDisposition?: string;
  /** Content‑ID for embedding the attachment inline in the HTML body */
  cid?: string;
  /** Encoding applied when content is a string (e.g. 'base64', 'hex') */
  encoding?: string;
  /** Custom headers for the individual MIME node */
  headers?: object;
  /** Advanced: Full pre‑built MIME node including headers. Overrides every other field. */
  raw?: string;
}

interface NocoDbFile {
  /** File URL (preferred) */
  url?: string;
  /** File title/name */
  title: string;
  /** MIME type of the file */
  mimetype: string;
  /** File size in bytes */
  size: number;
  /** Signed URL for secure access (preferred over url) */
  signedUrl?: string;
  /** Thumbnails object (ignored for email attachments) */
  thumbnails?: {
    tiny: {
      signedPath: string | never
      signedUrl: string | never
    },
    small: {
      signedPath: string | never
      signedUrl: string | never
    },
    card_cover: {
      signedPath: string | never
      signedUrl: string | never
    },
  } | never
}

interface EmailOptions {
  /** Recipient email address(es) */
  to: string | string[];
  /** Email subject line */
  subject: string;
  /** HTML content of the email */
  html?: string;
  /** Plain text content of the email */
  text?: string;
  /** Email attachments - supports both standard email attachments and AirDB file objects */
  attachments?: Array<EmailAttachment | NocoDbFile>;
  /** CC recipient email address(es) */
  cc?: string[];
  /** BCC recipient email address(es) */
  bcc?: string[];
}

interface EmailResult {
  /** Whether the email was successfully sent */
  success: boolean;
}

/**
 * Send an email from the script.
 * 
 * @param options - Email configuration options
 * @returns Promise that resolves to email send result
 * 
 * @example
 * \`\`\`javascript
 * // Send HTML email
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Hello World',
 *   html: '<h1>Welcome!</h1><p>Thanks for signing up.</p>'
 * });
 * 
 * // Send to multiple recipients
 * await script.email({
 *   to: ['user1@example.com', 'user2@example.com'],
 *   subject: 'Team Update',
 *   text: 'Here is the latest team update...'
 * });
 * 
 * // Send with attachments
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Files Attached',
 *   html: '<p>Please find the attached files.</p>',
 *   attachments: [
 *     // Standard email attachment
 *     {
 *       filename: 'report.pdf',
 *       href: 'https://example.com/report.pdf',
 *       contentType: 'application/pdf'
 *     },
 *     // AirDB file object (auto-converted)
 *     {
 *       title: 'document.pdf',
 *       mimetype: 'application/pdf',
 *       size: 1024000,
 *       signedUrl: 'https://storage.example.com/signed-url-123'
 *     },
 *     // Direct content attachment
 *     {
 *       filename: 'data.txt',
 *       content: 'Hello World',
 *       contentType: 'text/plain'
 *     }
 *   ]
 * });
 * \`\`\`
 */
declare function email(options: EmailOptions): Promise<EmailResult>;

/**
 * Script Email API for sending emails from scripts.
 * // Send email
 * await script.email({
 *   to: 'user@example.com',
 *   subject: 'Hello World',
 *   text: '<strong>It works!</strong>'
 * });
 */
declare const script: {
  email: typeof email;
};


/**
 * Configuration options for button inputs
 * @template T The type of value that the button will return when selected
 */
declare interface ButtonOption<T = string> {
   /**
    * The label to display on the button
    */
    label: string;
    
    /**
     * The value to return when the button is selected
     */
    
    value?: T;
    
    /**
     * The variant of the button
     * @default "default"
     * Possible values: "default", "danger", "primary", "secondary"
     */
    variant?: "default" | "danger" | "primary" | "secondary";
}

/**
* Raw binary data object
*/
declare interface NcBlob {
 /** Size in bytes */
 readonly size: number;
 
 /** MIME type */
 readonly type: string;
 
 /** Extract portion of blob data */
 slice(start?: number, end?: number, contentType?: string): Blob;
}

/**
* File system file object
* @extends NcBlob
*/
declare interface NcFile extends NcBlob {
 /** Last modified timestamp */
 readonly lastModified: number;
 
 /** File name with extension */
 readonly name: string;
}

interface RemoteFetchResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: {
    url: string;
    method: string;
    headers: Record<string, string>;
    data: any;
  };
  error?: {
    message: string;
    code?: string;
    name: string;
    stack?: string;
  };
}

declare function remoteFetchAsync<T = any>(
  url: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'
    headers?: Record<string, string>
    body?: string | null
  },
): Promise<RemoteFetchResponse<T>>

declare const output: {
  set: (key: string, value: any) => void
}

declare interface Collaborator {
  /**
   * The user ID of the collaborator.
   */
  readonly id: string

  /**
   * The name of the collaborator. Could be \`null\` if the user's account doesn't yet have a name.
   */
  readonly name: string

  /**
   * The email address of the user collaborator
   */
  readonly email: string
}

declare interface airDBRecord {
  /**
   * The unique identifier for this record.
   * For single primary key tables, this is the primary key value.
   * For composite primary keys, this is the concatenated values with "___" separator.
   */
  readonly id: string

  /**
   * The primary display value for this record.
   * Returns undefined if no primary value field is configured.
   */
  readonly name: string

  /**
   * Gets a specific cell value in this record.
   * The value format depends on the field type.
   *
   * @param fieldOrIdOrName - The field ID or name or Field to get the value for
   * @throws {Error} If the field is not found or not included in the query
   */
  getCellValue(fieldOrIdOrName: Field | string): any
  /**
   * Gets a specific cell value in this record, formatted as a string.
   * Special handling is provided for:
   * - User fields (returns display_name or email)
   * - Button fields (returns label)
   * - Other object values (returns toString())
   *
   * @param fieldOrIdOrName - The field ID or name to get the value for
   * @returns Empty string if value is null/undefined, string representation otherwise
   * @throws {Error} If the field is not found or not included in the query
   */
  getCellValueAsString(fieldOrIdOrName: Field | string): string
}

/**
 * Result set from a record query
 */
declare interface RecordQueryResult {
  /**
   * Array of record IDs in this result set
   */
  readonly recordIds: ReadonlyArray<string>

  /**
   * Array of records in this result set
   */
  readonly records: ReadonlyArray<airDBRecord>

  /**
   * Whether there are more records available to load
   */
  readonly hasMoreRecords: boolean

  /**
   * Get a specific record from the result set by ID
   *
   * @param recordId - ID of the record to retrieve
   * @throws {Error} If record is not found in the result set
   */
  getRecord(recordId: string): airDBRecord

  /**
   * Load the next page of records if available
   *
   * @returns Promise resolving to updated RecordQueryResult, or null if no more records
   */
  loadMoreRecords(): Promise<RecordQueryResult | null>
}

enum UITypes {
  ID = 'ID',
  LinkToAnotherRecord = 'LinkToAnotherRecord',
  ForeignKey = 'ForeignKey',
  Lookup = 'Lookup',
  SingleLineText = 'SingleLineText',
  LongText = 'LongText',
  Attachment = 'Attachment',
  Checkbox = 'Checkbox',
  MultiSelect = 'MultiSelect',
  SingleSelect = 'SingleSelect',
  Date = 'Date',
  Year = 'Year',
  Time = 'Time',
  PhoneNumber = 'PhoneNumber',
  GeoData = 'GeoData',
  Email = 'Email',
  URL = 'URL',
  Number = 'Number',
  Decimal = 'Decimal',
  Currency = 'Currency',
  Percent = 'Percent',
  Duration = 'Duration',
  Rating = 'Rating',
  Formula = 'Formula',
  Rollup = 'Rollup',
  DateTime = 'DateTime',
  CreatedTime = 'CreatedTime',
  LastModifiedTime = 'LastModifiedTime',
  Geometry = 'Geometry',
  JSON = 'JSON',
  SpecificDBType = 'SpecificDBType',
  Barcode = 'Barcode',
  QrCode = 'QrCode',
  Button = 'Button',
  Links = 'Links',
  User = 'User',
  CreatedBy = 'CreatedBy',
  LastModifiedBy = 'LastModifiedBy',
  Order = 'Order',
  UUID = 'UUID',
  Colour = 'Colour',
  AutoNumber = 'AutoNumber',
}

/**
 * Type definition for field options when creating or updating fields
 */

declare type FieldOptionsWriteFormat<FieldTypeT extends UITypes> = FieldTypeT extends UITypes.Checkbox
  ? {
      /**
       * Icon to display for the checkbox
       */
      icon: 'square' | 'circle-check' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'

      /**
       * Color of the checkbox when checked
       */
      color: string
    }
  : FieldTypeT extends UITypes.MultiSelect | UITypes.SingleSelect
  ? {
      /**
       * Available choices for single select / multi select fields
       */
      choices: Array<{
        id?: string // Optional for new choices
        title: string
        color: string
      }>
    }
  : FieldTypeT extends UITypes.LongText
  ? {
      /**
       * Whether to enable rich text formatting
       */
      rich_text: boolean
      /**
       * Whether to enable AI text generation
       */
      ai: boolean
    }
  : FieldTypeT extends UITypes.Number | UITypes.Decimal
  ? {
      /**
       * Thousand/decimal separator style.
       * - 'locale': use runtime locale
       * - 'none_period' / 'none_comma': no thousand grouping
       * - others: explicit thousand + decimal separators
       */
      separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'
      /**
       * @deprecated Use \`separator\` instead.
       * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
       * \`separator\` wins when both are set.
       */
      locale_string: boolean
    }
  : FieldTypeT extends UITypes.Currency
  ? {
      /**
       * Locale for currency formatting
       */
      locale: string
      /**
       * Currency code (e.g., 'USD')
       */
      code:
        | 'AED'
        | 'AFN'
        | 'ALL'
        | 'AMD'
        | 'ANG'
        | 'AOA'
        | 'ARS'
        | 'AUD'
        | 'AWG'
        | 'AZN'
        | 'BAM'
        | 'BBD'
        | 'BDT'
        | 'BGN'
        | 'BHD'
        | 'BIF'
        | 'BMD'
        | 'BND'
        | 'BOB'
        | 'BOV'
        | 'BRL'
        | 'BSD'
        | 'BTN'
        | 'BWP'
        | 'BYR'
        | 'BZD'
        | 'CAD'
        | 'CDF'
        | 'CHE'
        | 'CHF'
        | 'CHW'
        | 'CLF'
        | 'CLP'
        | 'CNY'
        | 'COP'
        | 'COU'
        | 'CRC'
        | 'CUP'
        | 'CVE'
        | 'CYP'
        | 'CZK'
        | 'DJF'
        | 'DKK'
        | 'DOP'
        | 'DZD'
        | 'EEK'
        | 'EGP'
        | 'ERN'
        | 'ETB'
        | 'EUR'
        | 'FJD'
        | 'FKP'
        | 'GBP'
        | 'GEL'
        | 'GHC'
        | 'GIP'
        | 'GMD'
        | 'GNF'
        | 'GTQ'
        | 'GYD'
        | 'HKD'
        | 'HNL'
        | 'HRK'
        | 'HTG'
        | 'HUF'
        | 'IDR'
        | 'ILS'
        | 'INR'
        | 'IQD'
        | 'IRR'
        | 'ISK'
        | 'JMD'
        | 'JOD'
        | 'JPY'
        | 'KES'
        | 'KGS'
        | 'KHR'
        | 'KMF'
        | 'KPW'
        | 'KRW'
        | 'KWD'
        | 'KYD'
        | 'KZT'
        | 'LAK'
        | 'LBP'
        | 'LKR'
        | 'LRD'
        | 'LSL'
        | 'LTL'
        | 'LVL'
        | 'LYD'
        | 'MAD'
        | 'MDL'
        | 'MGA'
        | 'MKD'
        | 'MMK'
        | 'MNT'
        | 'MOP'
        | 'MRO'
        | 'MTL'
        | 'MUR'
        | 'MVR'
        | 'MWK'
        | 'MXN'
        | 'MXV'
        | 'MYR'
        | 'MZN'
        | 'NAD'
        | 'NGN'
        | 'NIO'
        | 'NOK'
        | 'NPR'
        | 'NZD'
        | 'OMR'
        | 'PAB'
        | 'PEN'
        | 'PGK'
        | 'PHP'
        | 'PKR'
        | 'PLN'
        | 'PYG'
        | 'QAR'
        | 'ROL'
        | 'RON'
        | 'RSD'
        | 'RUB'
        | 'RWF'
        | 'SAR'
        | 'SBD'
        | 'SCR'
        | 'SDD'
        | 'SEK'
        | 'SGD'
        | 'SHP'
        | 'SIT'
        | 'SKK'
        | 'SLL'
        | 'SOS'
        | 'SRD'
        | 'STD'
        | 'SYP'
        | 'SZL'
        | 'THB'
        | 'TJS'
        | 'TMM'
        | 'TND'
        | 'TOP'
        | 'TRY'
        | 'TTD'
        | 'TWD'
        | 'TZS'
        | 'UAH'
        | 'UGX'
        | 'USD'
        | 'USN'
        | 'USS'
        | 'UYU'
        | 'UZS'
        | 'VEB'
        | 'VND'
        | 'VUV'
        | 'WST'
        | 'XAF'
        | 'XAG'
        | 'XAU'
        | 'XBA'
        | 'XBB'
        | 'XBC'
        | 'XBD'
        | 'XCD'
        | 'XDR'
        | 'XFO'
        | 'XFU'
        | 'XOF'
        | 'XPD'
        | 'XPF'
        | 'XPT'
        | 'XTS'
        | 'XXX'
        | 'YER'
        | 'ZAR'
        | 'ZMK'
        | 'ZWD'
    }
  : FieldTypeT extends UITypes.Duration
  ? {
      /**
       * Format configuration for duration
       */
      duration_format: 'h:mm' | 'h:mm:ss' | 'h:mm:ss.s' | 'h:mm:ss.ss' | 'h:mm:ss.sss'
    }
  : FieldTypeT extends UITypes.Rating
  ? {
      /**
       * Icon to display for rating
       */
      icon: 'star' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'
      /**
       * Maximum rating value (1-10)
       */
      max_value: number
      /**
       * Color of rating icons
       */
      color: string
    }
  : FieldTypeT extends UITypes.Date
  ? {
      /**
       * Date format string
       */
      date_format: string
    }
  : FieldTypeT extends UITypes.DateTime
  ? {
      /**
       * Date format string
       */
      date_format: string
      /**
       * Time format string
       */
      time_format: string
      /**
       * Whether to use 12-hour format
       */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
  : FieldTypeT extends UITypes.Time
  ? {
      /**
       * Whether to use 12-hour format
       */
      ['12hr_format']: boolean
    }
  : FieldTypeT extends UITypes.Email | UITypes.URL | UITypes.PhoneNumber
  ? {
      /**
       * Whether to validate user inputted data
       */
      validation: boolean
    }
  : FieldTypeT extends UITypes.Percent
  ? {
      /**
       * Whether to display as progress bar
       */
      show_as_progress: boolean
    }
  : FieldTypeT extends UITypes.Barcode
  ? {
      /**
       * Barcode format type
       */
      barcode_format:
        | 'CODE128'
        | 'upc'
        | 'EAN13'
        | 'EAN8'
        | 'EAN5'
        | 'EAN2'
        | 'CODE39'
        | 'ITF14'
        | 'MSI'
        | 'PHARMACODE'
        | 'CODABAR'
      /**
       * Field ID containing barcode value
       */
      barcode_value_field_id: string
    }
  : FieldTypeT extends UITypes.QrCode
  ? {
      /**
       * Field ID containing QR code value
       */
      qrcode_value_field_id: string
    }
  : FieldTypeT extends UITypes.Formula
  ? {
      /**
       * Formula expression
       */
      formula: string
      result:
        | {
            /**
             * Result format type
             */
            type:
              | UITypes.Decimal
              | UITypes.Currency
              | UITypes.Percent
              | UITypes.Rating
              | UITypes.Email
              | UITypes.URL
              | UITypes.PhoneNumber
              | UITypes.DateTime
              | UITypes.Date
              | UITypes.Time
              | UITypes.Checkbox
            /**
             * Format configuration for result
             */
            format: FieldOptionsWriteFormat<
              NonNullable<
                Extract<
                  typeof UITypes,
                  | UITypes.Decimal
                  | UITypes.Currency
                  | UITypes.Percent
                  | UITypes.Rating
                  | UITypes.Email
                  | UITypes.URL
                  | UITypes.PhoneNumber
                  | UITypes.DateTime
                  | UITypes.Date
                  | UITypes.Time
                  | UITypes.Checkbox
                >
              >
            >
          }
        | null
    }
  : FieldTypeT extends UITypes.Lookup
  ? {
      /**
       * Field to lookup in related table
       */
      related_table_lookup_field_id: string
      /**
       * Relation field to use
       */
      related_field_id: string
    }
  : FieldTypeT extends UITypes.Rollup
  ? {
      /**
       * Field to rollup from linked table
       */
      related_table_rollup_field_id: string
      /**
       * Rollup function to apply
       */
      rollup_function: 'min' | 'max' | 'sum' | 'avg' | 'count' | 'countAll' | 'countDistinct' | 'sumDistinct' | 'avgDistinct' | 'formula'
      /**
       * Formula over values when rollup_function is "formula"
       */
      formula?: string
      /**
       * Relation field to use
       */
      related_field_id: string
  }
  : FieldTypeT extends UITypes.Links
  ? {
      /**
       * Type of relation (e.g., 'mm' for many-to-many)
       * mm: Many-to-Many
       * hm: Has Many
       * oo: One-to-One
       * bt: Belongs To
       */
      relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
      /**
       * ID of related table
       */
      related_table_id: string
      /**
       * Optional view ID for limiting record selection
       */
      limit_record_selection_view_id?: string | null
    }
  : FieldTypeT extends UITypes.LinkToAnotherRecord
  ? {
      /**
       * Type of relation (e.g., 'mm' for many-to-many)
       * mm: Many-to-Many
       * hm: Has Many
       * oo: One-to-One
       * bt: Belongs To
       */
      relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
      /**
       * ID of related table
       */
      related_table_id: string
      /**
       * Optional view ID for limiting record selection
       */
      limit_record_selection_view_id?: string | null
    }
  : FieldTypeT extends UITypes.Button
  ? {
      /**
       * Button icon name
       */
      icon: string

      /**
       * Button label text
       */
      label: string

      /**
       * Button color theme
       */
      color: 'brand' | 'red' | 'green' | 'maroon' | 'blue' | 'yellow' | 'purple' | 'gray' | 'orange' | 'pink'

      /**
       * Button visual theme
       * - solid: Filled background with white text
       * - light: Light background with colored text
       * - text: No background, only colored text
       */
      theme: 'solid' | 'light' | 'text'
    } & (
      | {
          /**
           * URL type button that opens generated URL
           */
          type: 'url'
          /**
           * Formula to generate the URL
           * The Fields can be referenced in the formula using the format {field_name}
           */
          formula: string
          model?: never
          script_id?: never
          button_hook_id?: never
          integration_id?: never
        }
      | {
          /**
           * Script type button that executes a AirDB script
           */
          type: 'script'
          /**
           * ID of the script to execute
           */
          script_id: string
          formula?: never
          model?: never
          button_hook_id?: never
          integration_id?: never
        }
      | {
          /**
           * Webhook type button that calls configured webhook
           */
          type: 'webhook'
          /**
           * ID of the webhook to call
           */
          button_hook_id: string
          formula?: never
          model?: never
          script_id?: never
          integration_id?: never
        }
      | {
          /**
           * AI type button that generates cell values using AI
           */
          type: 'ai'
          /**
           * Model to use for AI generation
           */
          model: string
          /**
           * ID of the AI integration to use
           */
          integration_id: string

          /**
           * Prompt text for AI model
           * The Fields can be referenced in the prompt using the format {field_name}
           * Example: "Generate a description for the product {product_name}"
           */
          prompt: string
          
          /**
           * Output column IDs
           * IDs of columns where AI output should be stored
           */
          output_column_ids?: string

          script_id?: never
          button_hook_id?: never
        }
    )
  : FieldTypeT extends UITypes.User
  ? {
      /**
       * Whether multiple users can be selected
       */
      allow_multiple_users: boolean
    }
    : FieldTypeT extends UITypes.CreatedTime 
    ? {
      /**
      * Date format string
      */
      date_format: string
      /**
      * Time format string
      */
      time_format: string
      /**
      * Whether to use 12-hour format
      */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
    : FieldTypeT extends UITypes.LastModifiedTime
    ? {
      /**
      * Date format string
      */
      date_format: string
      /**
      * Time format string
      */
      time_format: string
      /**
      * Whether to use 12-hour format
      */
      ['12hr_format']: boolean
      /**
       * Timezone string
       */
      timezone: string | null
      /**
       * display_timezone boolean
       */
      display_timezone: boolean
      /**
       * use_same_timezone_for_all boolean
       */
       use_same_timezone_for_all: boolean
    }
  : FieldTypeT extends
      | UITypes.Order
      | UITypes.CreatedBy
      | UITypes.LastModifiedBy
      | UITypes.JSON
      | UITypes.SpecificDBType
      | UITypes.GeoData
      | UITypes.Geometry
      | UITypes.Attachment
      | UITypes.Year
      | UITypes.SingleLineText
      | UITypes.ID
      | UITypes.ForeignKey
  ? never
  : null

/**
 * Base interface that all field types extend.
 */
declare interface BaseField {
  /**
   * The unique identifier for the field.
   */
  readonly id: string

  /**
   * The name of the field as displayed in the UI.
   */
  readonly name: string

  /**
   * The type of the field as defined in UITypes enum.
   */
  readonly type: UITypes

  /**
   * Whether this is a system field (true) or user-defined field (false).
   */
  // readonly system: boolean

  /**
   * Whether this field is the primary key. Null if not applicable.
   */
   readonly primary_key: boolean | null

  /**
   * Whether this field is the primary value display field. Null if not applicable.
   */
   readonly primary_value: boolean | null
   
  /**
   * Whether this field is a system field
   */
   readonly is_system_field: boolean

  /**
   * Optional description of the field.
   */
  readonly description: string | null

  /**
   * Default value for the field if no value is provided.
   */
  readonly default_value: any

  /**
   * Configuration options specific to the field type.
   */
  readonly options: Record<string, any>
  
  /**
   * \`true\` if this field is computed, \`false\` otherwise. A field is "computed" if it's value is not
   * set by user input (e.g. autoNumber, formula, etc.).
   */
  readonly isComputed: boolean

  /**
   * Updates the options configuration for this field.
   *
   * @param options - New options configuration object. Structure depends on field type.
   * @returns Promise that resolves when update is complete
   */
  updateOptionsAsync(options: { [key: string]: unknown }): Promise<void>

  /**
   * Updates the description of this field.
   *
   * @param description - New description text, or null to remove description
   * @returns Promise that resolves when update is complete
   */
  updateDescriptionAsync(description: string | null): Promise<void>

  /**
   * Updates the display name of this field.
   *
   * @param name - New field name
   * @returns Promise that resolves when update is complete
   */
  updateNameAsync(name: string): Promise<void>
}

/**
 * Field type for primary key/ID columns.
 */
declare interface IDField extends BaseField {
  readonly type: UITypes.ID
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

/**
 * Field type for single line text input.
 */
declare interface SingleLineTextField extends BaseField {
  readonly type: UITypes.SingleLineText
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

/**
 * Field type for multi-line text input with optional rich text formatting.
 */
declare interface LongTextField extends BaseField {
  readonly type: UITypes.LongText
  readonly options: {
    /**
     * Whether rich text formatting is enabled.
     */
    rich_text: boolean
    /**
     * Whether AI text generation is enabled for this field.
     */
    ai: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.LongText>): Promise<void>
}

/**
 * Field type for multi-select dropdown input.
 */

declare interface MultiSelectField extends BaseField {
  readonly type: UITypes.MultiSelect
  readonly options: {
    /**
     * Available choices for multi select field.
     */
    choices: Array<{
      id?: string
      title: string
      color: string
    }>
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.MultiSelect>): Promise<void>
}

/**
 * Field type for single-select dropdown input.
 */

declare interface SingleSelectField extends BaseField {
  readonly type: UITypes.SingleSelect
  readonly options: {
    /**
     * Available choices for single select field.
     */
    choices: Array<{
      id?: string
      title: string
      color: string
    }>
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.SingleSelect>): Promise<void>
}

/**
 * Field type for Attachment Field.
 */
declare interface AttachmentField extends BaseField {
  readonly type: UITypes.Attachment
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface CheckboxField extends BaseField {
  readonly type: UITypes.Checkbox
  readonly options: {
    /**
     * Icon to display for the checkbox
     */
    icon: 'square' | 'circle-check' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'

    /**
     * Color of the checkbox when checked
     */
    color: string
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Checkbox>): Promise<void>
}

declare interface DateTimeField extends BaseField {
  readonly type: UITypes.DateTime
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.DateTime>): Promise<void>
}

declare interface DateField extends BaseField {
  readonly type: UITypes.Date
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Date>): Promise<void>
}

declare interface TimeField extends BaseField {
  readonly type: UITypes.Time
  readonly options: {
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Time>): Promise<void>
}

declare interface UrlField extends BaseField {
  readonly type: UITypes.URL
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.URL>): Promise<void>
}

declare interface PhoneNumberField extends BaseField {
  readonly type: UITypes.PhoneNumber
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.PhoneNumber>): Promise<void>
}

declare interface EmailField extends BaseField {
  readonly type: UITypes.Email
  readonly options: {
    /**
     * Whether to validate user inputted data
     */
    validation: boolean
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Email>): Promise<void>
}

declare interface PercentField extends BaseField {
  readonly type: UITypes.Percent
  readonly options: {
    /**
     * Whether to display as progress bar
     */
    show_as_progress: boolean
  }
}

declare interface BarcodeField extends BaseField {
  readonly type: UITypes.Barcode
  readonly options: {
    /**
     * Barcode format type
     */
    barcode_format: 'CODE128' | 'upc' | 'EAN13' | 'EAN8' | 'EAN5' | 'EAN2' | 'CODE39' | 'ITF14' | 'MSI' | 'PHARMACODE' | 'CODABAR'
    /**
     * Field ID containing barcode value
     */
    barcode_value_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Barcode>): Promise<void>
}

declare interface QrCodeField extends BaseField {
  readonly type: UITypes.QrCode
  readonly options: {
    /**
     * Field ID containing QR code value
     */
    qrcode_value_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.QrCode>): Promise<void>
}

declare interface FormulaField extends BaseField {
  readonly type: UITypes.Formula
  readonly options: {
    /**
     * Formula expression
     */
    formula: string
    result:
      | {
          /**
           * Result format type
           */
          type:
            | UITypes.Decimal
            | UITypes.Currency
            | UITypes.Percent
            | UITypes.Rating
            | UITypes.Email
            | UITypes.URL
            | UITypes.PhoneNumber
            | UITypes.DateTime
            | UITypes.Date
            | UITypes.Time
            | UITypes.Checkbox
          /**
           * Format configuration for result
           */
           format: FieldOptionsWriteFormat<UITypes.Decimal | UITypes.Currency | UITypes.Percent | UITypes.Rating | UITypes.Email | UITypes.URL | UITypes.PhoneNumber | UITypes.DateTime | UITypes.Date | UITypes.Time | UITypes.Checkbox>

        }
      | null
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Formula>): Promise<void>
}

declare interface LookupField extends BaseField {
  readonly type: UITypes.Lookup
  readonly options: {
    /**
     * Field to lookup in related table
     */
    related_table_lookup_field_id: string
    /**
     * Relation field to use
     */
    related_field_id: string
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Lookup>): Promise<void>
}

declare interface RollupField extends BaseField {
  readonly type: UITypes.Rollup
  readonly options: {
    /**
     * Field to rollup from linked table
     */
    related_table_rollup_field_id: string
    /**
     * Rollup function to apply
     */
    rollup_function: 'min' | 'max' | 'sum' | 'avg' | 'count' | 'countAll' | 'countDistinct' | 'sumDistinct' | 'avgDistinct' | 'formula'
    /**
     * Formula over values when rollup_function is "formula"
     */
    formula?: string
    /**
     * Relation field to use
     */
    related_field_id: string

    /**
     * The field type the result behaves as for filters: a formula rollup's result type,
     * or Date/DateTime for min/max over a date field. Absent for a plain number.
     */
    result_type?: 'Number' | 'Decimal' | 'Date' | 'DateTime' | 'Checkbox' | 'Time' | 'SingleLineText'

    /**
     * The field type and options the value displays as, as the grid shows it:
     * a sum of a currency field is Currency, a count is Number, a max of a date is Date.
     */
    result?: { type: string; options: { [key: string]: unknown } }

    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean

    /**
     * Number of decimal places to display
     * Possible values 0 - 8
     */
     precision: number
  }
  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Rollup>): Promise<void>
}

declare interface LinksField extends BaseField {
  readonly type: UITypes.Links
  readonly options: {
    /**
     * Type of relation (e.g., 'mm' for many-to-many)
     * mm: Many-to-Many
     * hm: Has Many
     * oo: One-to-One
     * bt: Belongs To
     */
    relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
    /**
     * ID of related table
     */
    related_table_id: string
    /**
     * Optional view ID for limiting record selection
     */
    limit_record_selection_view_id?: string | null
  }

  updateOptionsAsync(options: never): Promise<void>
}

declare interface YearField extends BaseField {
  readonly type: UITypes.Year
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface GeoDataField extends BaseField {
  readonly type: UITypes.GeoData
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface NumberField extends BaseField {
  readonly type: UITypes.Number
  readonly options: {
    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Number>): Promise<void>
}

declare interface DecimalField extends BaseField {
  readonly type: UITypes.Decimal
  readonly options: {
    /**
     * Thousand/decimal separator style.
     * - 'locale': use runtime locale
     * - 'none_period' / 'none_comma': no thousand grouping
     * - others: explicit thousand + decimal separators
     */
    separator: 'locale' | 'none_period' | 'none_comma' | 'comma_period' | 'period_comma' | 'space_period' | 'space_comma'

    /**
     * @deprecated Use \`separator\` instead.
     * \`true\` maps to \`comma_period\`, \`false\` to \`none_period\`.
     * \`separator\` wins when both are set.
     */
    locale_string: boolean

    /**
     * Number of decimal places to display
     * Possible values 0 - 8
     */
     precision: number
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Decimal>): Promise<void>
}

declare interface CurrencyField extends BaseField {
  readonly type: UITypes.Currency
  readonly options: {
    /**
     * Locale for currency formatting
     */
    locale: string
    /**
     * Currency code (e.g., 'USD')
     */
    code:
      | 'AED'
      | 'AFN'
      | 'ALL'
      | 'AMD'
      | 'ANG'
      | 'AOA'
      | 'ARS'
      | 'AUD'
      | 'AWG'
      | 'AZN'
      | 'BAM'
      | 'BBD'
      | 'BDT'
      | 'BGN'
      | 'BHD'
      | 'BIF'
      | 'BMD'
      | 'BND'
      | 'BOB'
      | 'BOV'
      | 'BRL'
      | 'BSD'
      | 'BTN'
      | 'BWP'
      | 'BYR'
      | 'BZD'
      | 'CAD'
      | 'CDF'
      | 'CHE'
      | 'CHF'
      | 'CHW'
      | 'CLF'
      | 'CLP'
      | 'CNY'
      | 'COP'
      | 'COU'
      | 'CRC'
      | 'CUP'
      | 'CVE'
      | 'CYP'
      | 'CZK'
      | 'DJF'
      | 'DKK'
      | 'DOP'
      | 'DZD'
      | 'EEK'
      | 'EGP'
      | 'ERN'
      | 'ETB'
      | 'EUR'
      | 'FJD'
      | 'FKP'
      | 'GBP'
      | 'GEL'
      | 'GHC'
      | 'GIP'
      | 'GMD'
      | 'GNF'
      | 'GTQ'
      | 'GYD'
      | 'HKD'
      | 'HNL'
      | 'HRK'
      | 'HTG'
      | 'HUF'
      | 'IDR'
      | 'ILS'
      | 'INR'
      | 'IQD'
      | 'IRR'
      | 'ISK'
      | 'JMD'
      | 'JOD'
      | 'JPY'
      | 'KES'
      | 'KGS'
      | 'KHR'
      | 'KMF'
      | 'KPW'
      | 'KRW'
      | 'KWD'
      | 'KYD'
      | 'KZT'
      | 'LAK'
      | 'LBP'
      | 'LKR'
      | 'LRD'
      | 'LSL'
      | 'LTL'
      | 'LVL'
      | 'LYD'
      | 'MAD'
      | 'MDL'
      | 'MGA'
      | 'MKD'
      | 'MMK'
      | 'MNT'
      | 'MOP'
      | 'MRO'
      | 'MTL'
      | 'MUR'
      | 'MVR'
      | 'MWK'
      | 'MXN'
      | 'MXV'
      | 'MYR'
      | 'MZN'
      | 'NAD'
      | 'NGN'
      | 'NIO'
      | 'NOK'
      | 'NPR'
      | 'NZD'
      | 'OMR'
      | 'PAB'
      | 'PEN'
      | 'PGK'
      | 'PHP'
      | 'PKR'
      | 'PLN'
      | 'PYG'
      | 'QAR'
      | 'ROL'
      | 'RON'
      | 'RSD'
      | 'RUB'
      | 'RWF'
      | 'SAR'
      | 'SBD'
      | 'SCR'
      | 'SDD'
      | 'SEK'
      | 'SGD'
      | 'SHP'
      | 'SIT'
      | 'SKK'
      | 'SLL'
      | 'SOS'
      | 'SRD'
      | 'STD'
      | 'SYP'
      | 'SZL'
      | 'THB'
      | 'TJS'
      | 'TMM'
      | 'TND'
      | 'TOP'
      | 'TRY'
      | 'TTD'
      | 'TWD'
      | 'TZS'
      | 'UAH'
      | 'UGX'
      | 'USD'
      | 'USN'
      | 'USS'
      | 'UYU'
      | 'UZS'
      | 'VEB'
      | 'VND'
      | 'VUV'
      | 'WST'
      | 'XAF'
      | 'XAG'
      | 'XAU'
      | 'XBA'
      | 'XBB'
      | 'XBC'
      | 'XBD'
      | 'XCD'
      | 'XDR'
      | 'XFO'
      | 'XFU'
      | 'XOF'
      | 'XPD'
      | 'XPF'
      | 'XPT'
      | 'XTS'
      | 'XXX'
      | 'YER'
      | 'ZAR'
      | 'ZMK'
      | 'ZWD'
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Currency>): Promise<void>
}

declare interface DurationField extends BaseField {
  readonly type: UITypes.Duration
  readonly options: {
    /**
     * Format configuration for duration
     */
    duration_format: 'h:mm' | 'h:mm:ss' | 'h:mm:ss.s' | 'h:mm:ss.ss' | 'h:mm:ss.sss'
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Duration>): Promise<void>
}

declare interface RatingField extends BaseField {
  readonly type: UITypes.Rating
  readonly options: {
    /**
     * Icon to display for rating
     */
    icon: 'star' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'
    /**
     * Maximum rating value (1-10)
     */
    max_value: number
    /**
     * Color of rating icons
     */
    color: string
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.Rating>): Promise<void>
}

declare interface CreatedTimeField extends BaseField {
  readonly type: UITypes.CreatedTime  
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.CreatedTime>): Promise<void>
}

declare interface LastModifiedTimeField extends BaseField {
  readonly type: UITypes.LastModifiedTime
  readonly options: {
    /**
     * Date format string
     */
    date_format: string
    /**
     * Time format string
     */
    time_format: string
    /**
     * Whether to use 12-hour format
     */
    ['12hr_format']: boolean
    /**
     * Timezone string
     */
    timezone: string | null
    /**
     * display_timezone boolean
     */
    display_timezone: boolean
    /**
     * use_same_timezone_for_all boolean
     */
    use_same_timezone_for_all: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.LastModifiedTime>): Promise<void>
}

declare interface LastModifiedByField extends BaseField {
  readonly type: UITypes.LastModifiedBy
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface CreatedByField extends BaseField {
  readonly type: UITypes.CreatedBy
  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface UserField extends BaseField {
  readonly type: UITypes.User
  readonly options: {
    /**
     * Whether multiple users can be selected
     */
    allow_multiple_users: boolean
  }

  updateOptionsAsync(options: FieldOptionsWriteFormat<UITypes.User>): Promise<void>
}

declare interface GeometryField extends BaseField {
  readonly type: UITypes.Geometry

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface JsonField extends BaseField {
  readonly type: UITypes.JSON

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface OrderField extends BaseField {
  readonly type: UITypes.Order

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface UUIDField extends BaseField {
  readonly type: UITypes.UUID

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ColourField extends BaseField {
  readonly type: UITypes.Colour

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface AutoNumberField extends BaseField {
  readonly type: UITypes.AutoNumber

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ButtonField extends BaseField {
  readonly type: UITypes.Button

  readonly options: {
    /**
     * Button icon name
     */
    icon: string

    /**
     * Button label text
     */
    label: string

    /**
     * Button color theme
     */
    color: 'brand' | 'red' | 'green' | 'maroon' | 'blue' | 'yellow' | 'purple' | 'gray' | 'orange' | 'pink'

    /**
     * Button visual theme
     * - solid: Filled background with white text
     * - light: Light background with colored text
     * - text: No background, only colored text
     */
    theme: 'solid' | 'light' | 'text'
  } & (
    | {
        /**
         * URL type button that opens generated URL
         */
        type: 'url'
        /**
         * Formula to generate the URL
         * The Fields can be referenced in the formula using the format {field_name}
         */
        formula: string
        model?: never
        script_id?: never
        button_hook_id?: never
        integration_id?: never
      }
    | {
        /**
         * Script type button that executes a AirDB script
         */
        type: 'script'
        /**
         * ID of the script to execute
         */
        script_id: string
        formula?: never
        model?: never
        button_hook_id?: never
        integration_id?: never
      }
    | {
        /**
         * Webhook type button that calls configured webhook
         */
        type: 'webhook'
        /**
         * ID of the webhook to call
         */
        button_hook_id: string
        formula?: never
        model?: never
        script_id?: never
        integration_id?: never
      }
    | {
        /**
         * AI type button that generates cell values using AI
         */
        type: 'ai'
        /**
         * Model to use for AI generation
         */
        model: string
        /**
         * ID of the AI integration to use
         */
        integration_id: string

        /**
         * Prompt text for AI model
         * The Fields can be referenced in the prompt using the format {field_name}
         * Example: "Generate a description for the product {product_name}"
         */
        formula: string

        script_id?: never
        button_hook_id?: never
      }
  )

  updateOptionsAsync(options: never): Promise<void>
}

declare interface ForeignKeyField extends BaseField {
  readonly type: UITypes.ForeignKey

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare interface LinkToAnotherRecordField extends BaseField {
  readonly type: UITypes.LinkToAnotherRecord

  readonly options: {
    /**
     * Type of relation (e.g., 'mm' for many-to-many)
     * mm: Many-to-Many
     * hm: Has Many
     * oo: One-to-One
     * bt: Belongs To
     */
    relation_type: 'mm' | 'hm' | 'oo' | 'bt' | 'om' | 'mo'
    /**
     * ID of related table
     */
    related_table_id: string
    /**
     * Optional view ID for limiting record selection
     */
    limit_record_selection_view_id?: string | null
  }

  updateOptionsAsync(options: never): Promise<void>
}

declare interface SpecificDBTypeField extends BaseField {
  readonly type: UITypes.SpecificDBType

  readonly options: never

  updateOptionsAsync(options: never): Promise<void>
}

declare type Field =
  | IDField
  | SingleLineTextField
  | LongTextField
  | MultiSelectField
  | SingleSelectField
  | AttachmentField
  | CheckboxField
  | DateTimeField
  | DateField
  | TimeField
  | UrlField
  | PhoneNumberField
  | EmailField
  | PercentField
  | BarcodeField
  | QrCodeField
  | FormulaField
  | LookupField
  | RollupField
  | LinksField
  | YearField
  | GeoDataField
  | DecimalField
  | NumberField
  | CurrencyField
  | DurationField
  | RatingField
  | CreatedByField
  | LastModifiedByField
  | CreatedTimeField
  | LastModifiedTimeField
  | UserField
  | GeometryField
  | JsonField
  | OrderField
  | UUIDField
  | ColourField
  | AutoNumberField
  | LinkToAnotherRecordField
  | ButtonField
  | ForeignKeyField
  | SpecificDBTypeField

declare interface View {
  /**
   * The unique ID of this view.
   */
  readonly id: string
  /**
   * The name of the view.
   */
  readonly name: string
  /**
   * Description of the view, if any.
   */
  readonly description: string | null
  /**
   * The type of the view, such as Grid, Calendar, or Kanban.
   */
  readonly type: 'grid' | 'form' | 'calendar' | 'gallery' | 'kanban' | 'map' | 'timeline' | 'gantt' | 'list'

  /**
   * Select records from the view. This action is asynchronous.
   * The view's filters apply, and only the fields the view shows are returned, even
   * when named in fields. Use table.selectRecordAsync to read a field the view hides.
   *
   * @param options - Query options including fields, sorts, and pagination
   */
  selectRecordsAsync(options?: {
    /**
     * Fields to include in results
     */
    fields?: ReadonlyArray<Field | string>
    /**
     * Sort specifications
     */
    sorts?: ReadonlyArray<{
      field: Field | string
      direction: 'asc' | 'desc'
    }>
    /**
     * Specific record IDs to fetch
     */
    recordIds?: ReadonlyArray<string | number>
    /**
     * Maximum records to return (default: 50)
     */
    pageSize?: number
    /**
     * Page number (default: 1)
     */
    page?: number
    /**
     * where filter expression
     */
    where?: string
    /**
     * Structured filter, ANDed with \`where\`. Field names are quoted for you.
     * @example { group_operator: 'OR', filters: [{ field: 'Status', operator: 'eq', value: 'Done' }, { field: 'Due', operator: 'isWithin', sub_operator: 'pastWeek' }] }
     */
    filter?: NcFilter
  }): Promise<RecordQueryResult>

  /**
   * Select a single record from the view. This action is asynchronous.
   * The view's filters apply, and only the fields the view shows are returned, even
   * when named in fields. Use table.selectRecordAsync to read a field the view hides.
   *
   * @param recordId - ID of the record to fetch
   * @param options - Options for selecting fields
   */
  selectRecordAsync(
    recordId: any,
    options?: {
      fields?: ReadonlyArray<Field | string>
    },
  ): Promise<airDBRecord | null>
}

declare interface Table {
  /**
   * The unique ID of this table.
   */
  readonly id: string

  /**
   * The name of the table.
   */
  readonly name: string

  /**
   * The description of this table, if it has one.
   */
  readonly description: string | null

  /**
   * The fields in this table.
   */
  readonly fields: ReadonlyArray<Field>

  /**
   * The views in this table.
   */
  readonly views: ReadonlyArray<View>

  /**
   * Get a field in the table by its id or name.
   */
  getField(idOrName: string): Field | undefined

  /**
   * Get a view in the table by its id or name.
   */
  getView(idOrName: string): View | undefined
  
 /**
  * Creates a new field in the table.
  * 
  * @param options Configuration for the new field
  * @returns Promise resolving to the newly created Field
  */
  createFieldAsync<T extends UITypes>(options: {
    /**
     * The name for the new field
     */
     name: string;
  
    /**
     * The type of field to create
     */
    type: T;
  
    /**
     * Optional description for the field
     */
     description?: string | null;
  
    /**
     * Optional default value for the field
     */
     default_value?: any;
  
    /**
     * Type-specific options for the field
     */
    options?: FieldOptionsWriteFormat<T>;
  }): Promise<Field>;

  /**
   * Select records from the table. This action is asynchronous.
   * Always includes primary key and primary value fields in results.
   */
  selectRecordsAsync(options?: {
    /**
     * Fields to include in results
     */
    fields?: ReadonlyArray<Field | string>
    /**
     * Sort specifications
     */
    sorts?: ReadonlyArray<{
      field: Field | string
      direction: 'asc' | 'desc'
    }>
    /**
     * Specific record IDs to fetch
     */
    recordIds?: ReadonlyArray<string | number>
    /**
     * Maximum records to return (default: 50)
     */
    pageSize?: number
    /**
     * Page number (default: 1)
     */
    page?: number
    /**
     * where filter expression
     */
    where?: string
    /**
     * Structured filter, ANDed with \`where\`. Field names are quoted for you.
     * @example { group_operator: 'OR', filters: [{ field: 'Status', operator: 'eq', value: 'Done' }, { field: 'Due', operator: 'isWithin', sub_operator: 'pastWeek' }] }
     */
    filter?: NcFilter
  }): Promise<RecordQueryResult>

  /**
   * Select a single record from the table. This action is asynchronous.
   * Always includes primary key and primary value fields in results.
   */
  selectRecordAsync(
    recordId: any,
    options?: {
      fields?: ReadonlyArray<Field | string>
    },
  ): Promise<airDBRecord | null>

  /**
   * Creates a new record with the specified field values.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * @param data - airDBRecord data with field values
   * @returns ID of created record
   */
  createRecordAsync(data: { [key: string]: unknown }): Promise<string>

  /**
   * Creates any number of records with the specified field values.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * Records are sent 10 per request, in order. Batches are not atomic together:
   * if one fails, \`error.details.completedIds\` lists the records already created.
   *
   * @param data - Array of record data with field values
   * @returns Array of created record IDs
   */
  createRecordsAsync(data: Array<{ fields: { [key: string]: unknown } }>): Promise<string[]>

  /**
   * Updates field values for a record.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * @param recordOrRecordId - ID of record to update
   * @param data - New field values
   * @returns The record as saved, or \`null\` if it is not readable afterwards
   */
  updateRecordAsync(recordOrRecordId: airDBRecord | any, data: { [key: string]: unknown }): Promise<airDBRecord | null>

  /**
   * Updates field values for any number of records.
   * Field values can be referenced by either field name or ID.
   * This action is asynchronous.
   *
   * Records are sent 10 per request, in order. Batches are not atomic together:
   * if one fails, \`error.details.completedIds\` lists the records already updated.
   *
   * @param records - Array of record updates
   * @returns The records as saved
   */
  updateRecordsAsync(records: Array<{id: string | airDBRecord; fields: {[key: string]: unknown}}>): Promise<airDBRecord[]>;

  /**
   * Delete any number of records, 10 per request.
   * Batches are not atomic together: if one fails,
   * \`error.details.completedIds\` lists the records already deleted.
   * This action is asynchronous.
   *
   * @param records - Array of ids or records
   */
  deleteRecordsAsync(records: Array<string | airDBRecord>): Promise<void>;

  /**
   * Triggers an action for specified rows using a Button field.
   * This is useful for bulk processing button actions (such as AI generation) programmatically.
   * This action is asynchronous.
   *
   * @param params - Action parameters
   * @param params.rowIds - Array of record IDs to process (max 25)
   * @param params.columnId - ID of the Button field to trigger
   * @returns Array of updated records
   */
  generateRowsAsync(params: { rowIds: string[]; columnId: string }): Promise<airDBRecord[]>;

    /**
   * Delete a record.
   * This action is asynchronous.
   *
   * @param recordIdOrRecord - Id or Record
   */
  deleteRecordAsync(recordIdOrRecord: string | airDBRecord): Promise<void>;
}
declare interface ConfigItem {
  readonly type: 'table' | 'field' | 'view' | 'text' | 'number' | 'select'
  readonly key: string
}

`;output=[];indent=0;is_workflow=!1;constructor(e=!1){this.is_workflow=e,this.output.push(e?this.initalCodeForWorkflow:this.initialCodeForScripts),this.output.push(p)}write(e=``){this.output.push(`  `.repeat(this.indent)+e)}mapDataTypeToTypeScript(e){if(!e)return`any`;switch(e){case r.TEXT:return`string`;case r.NUMBER:return`number`;case r.BOOLEAN:return`boolean`;case r.DATE:case r.DATETIME:return`Date`;case r.MULTI_SELECT:case r.SELECT:return`string[]`;case r.JSON:return`any`;default:return`any`}}detectPlainValueType(e){if(e==null)return`any`;if(e===`true`||e===`false`||typeof e==`boolean`)return`boolean`;if(typeof e==`number`||!isNaN(Number(e))&&e.toString().trim()!==``){let t=typeof e==`number`?e:Number(e);if(!isNaN(t)&&isFinite(t))return`number`}return Array.isArray(e)?`any[]`:typeof e==`object`?`any`:`string`}generateTypeFromVariableDefinition(e,t=!1){if(e.type===i.Array||e.isArray){let n=e.extra?.itemSchema;return n&&n.length>0?`Array<${this.generateObjectTypeFromSchema(n,t)}>`:`string[]`}if(e.type===i.Object&&e.children&&e.children.length>0)return this.generateObjectTypeFromSchema(e.children,t);switch(e.type){case i.String:return`string`;case i.Number:case i.Integer:return`number`;case i.Boolean:return`boolean`;case i.Date:case i.DateTime:return`Date`;case i.Object:return`any`;default:return`any`}}escapeForTsPropertyName(e){return/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(e)?e:`"${e.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`)}"`}generateObjectTypeFromSchema(e,t=!1){if(!e||e.length===0)return`any`;let n=[];for(let t of e){let e=t.key.match(f),r=e?a(e[1]):t.key.split(`.`).pop()||`unknown`,i=this.escapeForTsPropertyName(r),o=this.generateTypeFromVariableDefinition(t,!0);t.extra?.description&&n.push(`  /** ${t.extra.description} */`),n.push(`  ${i}: ${o};`)}return t?`{\n${n.join(`
`)}\n  }`:`{\n${n.join(`
`)}\n}`}indent_in(){this.indent++}indent_out(){this.indent--}formatJSDoc(e){Array.isArray(e)||(e=[e]),this.write(`/**`);for(let t of e)this.write(` * ${t}`);this.write(` */`)}typeNameMap=new Map;pascalCase(e,t){let n=`${t}:${e}`,r=this.typeNameMap.get(n);if(r)return r;let i=e.replace(/[^a-zA-Z0-9\s-_]/g,` `).split(/[\s-_]+/).filter(Boolean).map(e=>{let t=/^\d/.test(e)?`N${e}`:e;return t.charAt(0).toUpperCase()+t.slice(1)}).join(``);return this.typeNameMap.set(n,i),i}getFieldInterfaceName(e){return{ID:`IDField`,LinkToAnotherRecord:`LinkToAnotherRecordField`,ForeignKey:`ForeignKeyField`,Lookup:`LookupField`,SingleLineText:`SingleLineTextField`,LongText:`LongTextField`,Attachment:`AttachmentField`,Checkbox:`CheckboxField`,MultiSelect:`MultiSelectField`,SingleSelect:`SingleSelectField`,Date:`DateField`,Year:`YearField`,Time:`TimeField`,PhoneNumber:`PhoneNumberField`,GeoData:`GeoDataField`,Email:`EmailField`,URL:`UrlField`,Number:`NumberField`,Decimal:`DecimalField`,Currency:`CurrencyField`,Percent:`PercentField`,Duration:`DurationField`,Rating:`RatingField`,Formula:`FormulaField`,Rollup:`RollupField`,DateTime:`DateTimeField`,CreatedTime:`CreatedTimeField`,LastModifiedTime:`LastModifiedTimeField`,Geometry:`GeometryField`,JSON:`JsonField`,SpecificDBType:`SpecificDBTypeField`,Barcode:`BarcodeField`,QrCode:`QrCodeField`,Button:`ButtonField`,Links:`LinksField`,User:`UserField`,CreatedBy:`CreatedByField`,LastModifiedBy:`LastModifiedByField`,Order:`OrderField`,UUID:`UUIDField`,Colour:`ColourField`,AutoNumber:`AutoNumberField`}[e]||`Field`}getFieldTypeString(e){return`UITypes.${e}`}isSystemField(e){return!!e.system}isLinkField(e){return!e.system&&(e.type===o.Links||e.type===o.LinkToAnotherRecord)}fieldRefType(e,t){return`${JSON.stringify(t.name)} | NcFieldId<${JSON.stringify(t.id)}> | ${this.pascalCase(e,`table`)}Table_${this.pascalCase(t.name,`field`)}Field`}linkTargetRecordType(e){let t=this.tables.find(t=>t.id===e.options?.related_table_id);return t?`${this.pascalCase(t.name,`table`)}Table_Record`:`NocoDBRecord`}filterSpec(e){let t=e.type;if(t===o.Button)return null;if(t===o.Rollup&&e.options?.result?.type){let t=this.filterSpec({id:e.id,type:e.options.result.type,options:e.options.result.options});return t&&{...t,whereOps:[...c,...s]}}if([o.Formula,o.Lookup,o.Rollup].includes(t))return{kind:`any`,whereOps:[...c,...s]};let n=u(t).filter(n=>d({fk_column_id:e.id},n,t,!0)).map(e=>e.value),r=n.includes(`gt`),i=[o.Date,o.DateTime,o.CreatedTime,o.LastModifiedTime].includes(t),a=[...n.filter(e=>l.includes(e)),...r&&!i?[`btw`,`nbtw`]:[],...n.includes(`like`)?[`in`]:[]],f=[...new Set([...n,...a,...m.WHERE_ANY_FIELD_OPS,...r?[`ge`,`le`]:[]])];if(i)return{kind:`date`,ops:a,whereOps:f,value:`string`};let p=`string`;return t===o.ID?p=`string | number`:r&&t!==o.Time?p=`number`:[o.SingleSelect,o.MultiSelect].includes(t)&&e.options?.choices?.length&&(p=e.options.choices.map(e=>JSON.stringify(e.title)).join(` | `)),{kind:`value`,ops:a,whereOps:f,value:p}}static WHERE_ANY_FIELD_OPS=[`eq`,`neq`,`not`,`is`,`isnot`,`in`,`blank`,`notblank`,`empty`,`notempty`,`null`,`notnull`,...s];generateTableTypeAliases(e,t,n=[]){let r=`${this.pascalCase(e,`table`)}Table`,i=t.filter(e=>!e.system),a=[...i.map(e=>JSON.stringify(e.name)),...i.map(e=>`NcFieldId<${JSON.stringify(e.id)}>`),...n.flatMap(e=>[e.name,e.id].map(e=>`NcFieldId<${JSON.stringify(e)}>`))];this.formatJSDoc([`Name or id of a field in ${e}.`]),this.write(`declare type ${r}_FieldName = ${a.length?a.join(` | `):`never`}`);let l=(e,t)=>e.flatMap(e=>{let n=t?{kind:`any`,whereOps:[...c,...s]}:this.filterSpec(e);return n?[{field:e,spec:n,hidden:t}]:[]}),u=[...l(i,!1),...l(n,!0)],d=e=>e.map(e=>`'${e}'`).join(` | `),f=u.flatMap(({field:e,spec:t,hidden:n})=>(n?[`NcFieldId<${JSON.stringify(e.name)}>`,`NcFieldId<${JSON.stringify(e.id)}>`]:[JSON.stringify(e.name),`NcFieldId<${JSON.stringify(e.id)}>`,`${r}_${this.pascalCase(e.name,`field`)}Field`]).map(e=>t.kind===`any`?`NcFilterConditionOn<${e}>`:t.kind===`date`?`NcDateConditionOf<${e}, ${d(t.ops)}>`:`NcConditionOf<${e}, ${d(t.ops)}, ${t.value}>`));this.formatJSDoc([`A filter condition on ${e}; operators and values follow each field's type.`]),this.write(`declare type ${r}_FilterCondition =`),this.indent_in(),this.write(f.length?f.map(e=>`| ${e}`).join(`
    `):`never`),this.indent_out(),this.write(`declare type ${r}_Filter = NcFilterOf<${r}_FilterCondition>`);let p=e=>u.flatMap(t=>[t.field.name,t.field.id].map(n=>`${JSON.stringify(n)}: ${e(t)}`)).join(`; `),m=e=>JSON.stringify((e.spec.kind===`any`?[`eq`,`neq`,`gt`,`lt`,`gte`,`lte`,`like`,`nlike`,`blank`,`notblank`]:e.spec.ops).join(`, `)),h=u.filter(({field:e,spec:t})=>t.kind===`date`&&e.type!==o.Rollup).flatMap(({field:e})=>[JSON.stringify(e.name),JSON.stringify(e.id)]),g=i.map(e=>e.name),_=g.length>15?`${g.slice(0,15).join(`, `)}, …`:g.join(`, `);this.write(`declare type ${r}_WhereSpec = {`),this.indent_in(),this.write(`ops: { ${p(e=>d(e.spec.whereOps))} }`),this.write(`hints: { ${p(m)} }`),this.write(`dates: ${h.length?h.join(` | `):`never`}`),this.write(`name: ${JSON.stringify(e)}`),this.write(`fields: ${JSON.stringify(_)}`),this.indent_out(),this.write(`}`),this.formatJSDoc([`A where string on ${e}, e.g. \`(Status,eq,Open)~and(Amount,gt,5)\`.`]),this.write(`declare type ${r}_Where<W extends string> = NcWhereOf<W, ${r}_WhereSpec>`),this.write(``)}linkMethodOverloads(e,t,n,r){let i=t.filter(e=>this.isLinkField(e));return i.length?i.map(t=>{let i=`${this.linkTargetRecordType(t)} | string | number`;return`${n}(${r}field: ${this.fieldRefType(e,t)}, records: ${i} | ReadonlyArray<${i}>): Promise<void>`}):[`${n}(${r}field: never, records: never): Promise<void>`]}attachmentMethodOverloads(e,t,n,r){let i=`${this.pascalCase(e,`table`)}Table_Record`,a=t.filter(e=>!e.system&&e.type===o.Attachment);return a.length?a.map(t=>`${n}(${r}field: ${this.fieldRefType(e,t)}, file: NcScriptFile, options?: NcUploadOptions): Promise<${i}>`):[`${n}(${r}field: never, file: NcScriptFile, options?: NcUploadOptions): Promise<${i}>`]}getFieldValueType(e,t){switch(e.type){case o.ID:return`number`;case o.UUID:return`string`;case o.AutoNumber:return`number`;case o.LinkToAnotherRecord:{if(t)return[`oo`,`bt`].includes(e.options.relation_type)?`{id: string} | null`:`Array<{id: string}>`;let n=this.tables.find(t=>t.id===e.options.related_table_id);return n?[`oo`,`bt`].includes(e.options.relation_type)?`${this.pascalCase(n.name,`table`)}Table_Record | null`:`${this.pascalCase(n.name,`table`)}Table_RecordQueryResult`:`airDBRecord | RecordQueryResult | null`}case o.ForeignKey:return`string`;case o.Order:return`number`;case o.Lookup:return`Array<unknown>`;case o.SingleLineText:case o.LongText:case o.PhoneNumber:case o.Email:case o.URL:case o.GeoData:case o.Geometry:case o.SpecificDBType:case o.Barcode:case o.QrCode:case o.Date:case o.Time:case o.DateTime:case o.CreatedTime:case o.LastModifiedTime:case o.Colour:return`string`;case o.JSON:return`any`;case o.Year:case o.Number:case o.Decimal:case o.Currency:case o.Percent:case o.Duration:case o.Rating:return`number`;case o.Links:return t?[`oo`,`bt`].includes(e.options?.relation_type)?`{id: string} | null`:`Array<{id: string}>`:`number`;case o.Checkbox:return`boolean`;case o.SingleSelect:return e.options?.choices?`${e.options.choices.map(e=>`'${e.title}'`).join(` | `)} | string | null`:`string | null`;case o.MultiSelect:return e.options?.choices?`Array<${e.options.choices.map(e=>`'${e.title}'`).join(` | `)}>`:`Array<string>`;case o.Attachment:return`Array<{
        url?: string;
        path?: string;
        title: string;
        mimetype: string;
        size: number;
        /** 'failed' when the file at url could not be downloaded; such an item has only id, url, status and error */
        status?: 'failed';
        /** Why the download failed */
        error?: string;
        signedPath?: string;
        signedUrl?: string;
        thumbnails?: {
          tiny: {
            signedPath: string | never
            signedUrl: string | never
          },
          small: {
            signedPath: string | never
            signedUrl: string | never
          },
          card_cover: {
            signedPath: string | never
            signedUrl: string | never
          },
        } | never
      }>`;case o.Formula:return`string | number | boolean | null`;case o.Rollup:{let t=e.options?.result;return t?.type?this.getFieldValueType({type:t.type,options:t.options??{}}):this.getRollupValueType(e)||`string | number`}case o.Button:return`{
        label: string
        icon: string | never
      } & (
        {
          type: 'url'
          url: string
        }
        | {
          type: 'script'
          fk_script_id: string
        }
        | {
          type: 'webhook'
          button_hook_id: string
        }
      )`;case o.User:return e.options?.allow_multiple_users?`Collaborator[]`:`Collaborator | null`;case o.CreatedBy:case o.LastModifiedBy:return`Collaborator | null`;default:return`unknown`}}static NUMERIC_ROLLUP_FUNCTIONS=new Set([`count`,`countAll`,`countDistinct`,`sum`,`avg`,`sumDistinct`,`avgDistinct`]);static NON_NUMERIC_MIN_MAX_TYPES=new Set([o.Date,o.Time,o.DateTime,o.CreatedTime,o.LastModifiedTime,o.Year,o.Currency,o.Duration]);getRollupValueType(e){let t=e.options?.rollup_function,n=e.options?.related_field_id,r=e.options?.related_table_rollup_field_id;if(!t||!n||!r)return null;if(t===`formula`){let t=e.options?.result_type;switch(t){case o.Number:case o.Decimal:return`number`;case o.Checkbox:return`boolean`;default:return t?`string`:null}}if(m.NUMERIC_ROLLUP_FUNCTIONS.has(t))return`number`;let i=null;for(let e of this.tables)if(i=e.fields?.find(e=>e.id===n),i)break;if(!i)return null;let a=this.tables.find(e=>e.id===i.options?.related_table_id);if(!a)return null;let s=a.fields?.find(e=>e.id===r);return s?m.NON_NUMERIC_MIN_MAX_TYPES.has(s.type)?this.getFieldValueType(s):`number`:null}generateFieldOptions(e){switch(e.type){case o.SingleLineText:case o.Attachment:case o.ID:case o.Year:case o.GeoData:case o.Geometry:case o.JSON:case o.Order:case o.UUID:case o.Colour:case o.AutoNumber:case o.CreatedBy:case o.LastModifiedBy:case o.ForeignKey:case o.SpecificDBType:return`never`;case o.LongText:return`{
        rich_text: ${!!e.options?.rich_text},
        ai: ${!!e.options?.ai}
      }`;case o.SingleSelect:case o.MultiSelect:return`{
        choices: [
          ${e.options?.choices?.map(e=>`{
            ${e.id?`id: '${e.id}',`:``}
            title: '${e.title}',
            color: '${e.color}'
          }`).join(`,
          `)||``}
        ]
      }`;case o.Checkbox:return`{
        icon: ${e.options?.icon?`'${e.options.icon}'`:`'square' | 'circle-check' | 'heart' | 'circle-filled' | 'thumbs-up' | 'flag'`},
        color: '${e.options?.color||``}'
      }`;case o.DateTime:case o.CreatedTime:case o.LastModifiedTime:return`{
        date_format: '${e.options?.date_format||``}',
        time_format: '${e.options?.time_format||``}',
        ['12hr_format']: ${!!e.options?.[`12hr_format`]},
        timezone: ${e.options?.timezone||`null`},
        display_timezone: ${!!e.options?.display_timezone},
        use_same_timezone_for_all: ${!!e.options?.use_same_timezone_for_all}
      }`;case o.Date:return`{
        date_format: '${e.options?.date_format||``}'
      }`;case o.Time:return`{
        ['12hr_format']: ${!!e.options?.[`12hr_format`]}
      }`;case o.Email:case o.URL:case o.PhoneNumber:return`{
        validation: ${!!e.options?.validation}
      }`;case o.Percent:return`{
        show_as_progress: ${!!e.options?.show_as_progress}
      }`;case o.Barcode:return`{
        barcode_format: '${e.options?.barcode_format||`CODE128`}',
        barcode_value_field_id: '${e.options?.barcode_value_field_id||``}'
      }`;case o.QrCode:return`{
        qrcode_value_field_id: '${e.options?.qrcode_value_field_id||``}'
      }`;case o.Formula:return e.options?.formula?`{
          formula: '${e.options.formula}',
          result: ${e.options.result?`{
                    type: ${this.getFieldTypeString(e.options.result.type)},
                    format: ${e.options.result.options?this.generateFieldOptions({type:e.options.result.type,options:e.options.result.options}):`null`}
                  }`:`null`}
        }`:`null`;case o.Lookup:return`{
        related_table_lookup_field_id: '${e.options?.related_table_lookup_field_id||``}',
        related_field_id: '${e.options?.related_field_id||``}'
      }`;case o.Rollup:return`{
        related_table_rollup_field_id: '${e.options?.related_table_rollup_field_id||``}',
        rollup_function: '${e.options?.rollup_function||`count`}',
        related_field_id: '${e.options?.related_field_id||``}',
        separator: '${e.options?.separator||`none_period`}',
        locale_string: ${!!e.options?.locale_string},
        precision: ${Number(e.options?.precision??1)}
      }`;case o.Links:case o.LinkToAnotherRecord:return`{
        relation_type: '${e.options?.relation_type||`mm`}',
        related_table_id: '${e.options?.related_table_id||``}',
        limit_record_selection_view_id: ${e.options?.limit_record_selection_view_id?`'${e.options.limit_record_selection_view_id}'`:`null`}
      }`;case o.Number:case o.Decimal:return`{
        separator: '${e.options?.separator||`none_period`}',
        locale_string: ${!!e.options?.locale_string}
      }`;case o.Currency:return`{
        locale: '${e.options?.locale||`en-US`}',
        code: '${e.options?.code||`USD`}'
      }`;case o.Duration:return`{
        duration_format: '${e.options?.duration_format||`h:mm`}'
      }`;case o.Rating:return`{
        icon: '${e.options?.icon||`star`}',
        max_value: ${e.options?.max_value||5},
        color: '${e.options?.color||``}'
      }`;case o.User:return`{
        allow_multiple_users: ${!!e.options?.allow_multiple_users}
      }`;case o.Button:{let t=`{
        icon: '${e.options?.icon||``}',
        label: '${e.options?.label||``}',
        color: '${e.options?.color}',
        theme: '${e.options?.theme}'
      }`;switch(e.options?.type){case`url`:return`${t} & {
            type: 'url',
            formula: '${e.options?.formula||``}',
            model?: never,
            script_id?: never,
            button_hook_id?: never,
            integration_id?: never
          }`;case`script`:return`${t} & {
            type: 'script',
            script_id: '${e.options?.script_id||``}',
            formula?: never,
            model?: never,
            button_hook_id?: never,
            integration_id?: never
          }`;case`webhook`:return`${t} & {
            type: 'webhook',
            button_hook_id: '${e.options?.button_hook_id||``}',
            formula?: never,
            model?: never,
            script_id?: never,
            integration_id?: never
          }`;case`ai`:return`${t} & {
            type: 'ai',
            model: '${e.options?.model||``}',
            integration_id: '${e.options?.integration_id||``}',
            formula: '${e.options?.formula||``}',
            script_id?: never,
            button_hook_id?: never
          }`;default:return t}}default:return`never`}}generateFieldInterface(e,n){let r=`${this.pascalCase(e,`table`)}Table_${this.pascalCase(n.name,`field`)}Field`,i=this.getFieldInterfaceName(n.type);this.write(`declare interface ${r} extends ${i} {`),this.indent_in(),this.formatJSDoc(`The unique identifier for the field`),this.write(`readonly id: '${n.id}'`),this.formatJSDoc(`The name of the field as displayed in the UI`),this.write(`readonly name: '${n.name}'`),this.formatJSDoc(`The type of the field as defined in UITypes enum`),this.write(`readonly type: ${this.getFieldTypeString(n.type)}`),this.formatJSDoc(`Whether this field is a computed field`),this.write(`readonly isComputed: ${t(n.type)}`),this.formatJSDoc(`Optional description of the field`),this.write(`readonly description: '${n.description||``}'`),this.formatJSDoc(`Default value for the field if no value is provided`),this.write(`readonly default_value: '${n.default_value||``}'`),this.formatJSDoc([`The configuration options of the field. The structure of the field's options depend on the field's`,`type. See cell values & field options for the options structure of each field`,`type.`]),this.write(`readonly options: ${this.generateFieldOptions(n)}`),this.indent_out(),this.write(`}`),this.write(``)}generateRecordInterface(e,t){let n=`${this.pascalCase(e,`table`)}Table_Record`;this.write(`declare interface ${n} extends airDBRecord {`),this.indent_in();for(let n of this.sortFieldsReadonlyLast(t)){let t=this.getFieldValueType(n),r=`${this.pascalCase(e,`table`)}Table_${this.pascalCase(n.name,`field`)}Field`;this.formatJSDoc([`Gets a specific cell value in this record. See cell values & field options for the cell value format for each field type.`]),this.write(`getCellValue(name: '${n.name}'): ${t}`),this.write(`getCellValue(field: ${r}): ${t}`),this.formatJSDoc(["Gets a specific cell value in this record, formatted as a `string`."]),this.write(`getCellValueAsString(name: '${n.name}'): string`)}this.write(`getCellValue(fieldOrIdOrName: Field | string): any`),this.write(`getCellValueAsString(fieldOrIdOrName: Field | string): string`),this.formatJSDoc([`The table this record belongs to.`]),this.write(`readonly table: ${this.pascalCase(e,`table`)}Table`),this.formatJSDoc([`Links records through a Links field of this record. Existing links stay.`]);for(let n of this.linkMethodOverloads(e,t,`linkAsync`,``))this.write(n);this.formatJSDoc([`Removes the given links from this record. Other links stay.`]);for(let n of this.linkMethodOverloads(e,t,`unlinkAsync`,``))this.write(n);this.formatJSDoc([`Uploads a file into an Attachment field of this record, after the files already there.`,`Resolves to the record as saved.`,`@example await record.uploadAttachmentAsync('Files', csvText, { filename: 'march.csv' })`]);for(let n of this.attachmentMethodOverloads(e,t,`uploadAttachmentAsync`,``))this.write(n);this.indent_out(),this.write(`}`),this.write(``),this.generateRecordQueryResultInterface(e,t)}generateRecordQueryResultInterface(e,t){let n=`${this.pascalCase(e,`table`)}Table_Record`;this.write(`declare interface ${this.pascalCase(e,`table`)}Table_RecordQueryResult extends RecordQueryResult {`),this.indent_in(),this.formatJSDoc([`Array of records in this result set`]),this.write(`readonly records: ReadonlyArray<${n}>`),this.formatJSDoc([`Get a specific record in the query result, or throw if that record doesn't exist or was filtered`,`out.`]),this.write(`getRecord(recordId: string): ${n}`),this.indent_out(),this.write(`}`),this.write(``)}writeQueryMethods(e,t){let n=`Field | ${e}_FieldName | NcWideString<F>`;this.write(`selectRecordsAsync<W extends string = string, F extends string = never>(options?: {
    /**
     * Fields to include in results
     */
    fields?: ReadonlyArray<${n}>
    /**
     * Sort specifications
     */
    sorts?: ReadonlyArray<{
      field: ${n}
      direction: 'asc' | 'desc'
    }>
    /**
     * Specific record IDs to fetch
     */
    recordIds?: ReadonlyArray<string | number>
    /**
     * Maximum records to return (default: 50)
     */
    pageSize?: number
    /**
     * Page number (default: 1)
     */
    page?: number
    /**
     * Where string, checked against this table's fields: \`(Status,eq,Open)~and(Amount,gt,5)\`
     */
    where?: ${e}_Where<W>
    /**
     * Structured filter, ANDed with \`where\`
     */
    filter?: ${e}_Filter
  }): Promise<${e}_RecordQueryResult>`),this.formatJSDoc([t===`view`?"Number of records in this view (its filters apply) matching `where` / `filter`.":"Number of records matching `where` / `filter` (all records when neither is given)."]),this.write(`countRecordsAsync<W extends string = string>(options?: { where?: ${e}_Where<W>; filter?: ${e}_Filter }): Promise<number>`)}writeSelectRecordAsync(e){this.write(`selectRecordAsync<F extends string = never>(
    recordId: string | number,
    options?: {
      fields?: ReadonlyArray<Field | ${e}_FieldName | NcWideString<F>>
    },
  ): Promise<${e}_Record | null>`)}generateViewInterface(e,t){let n=`${this.pascalCase(e,`table`)}Table_${this.pascalCase(t.name,`view`)}View`;this.write(`declare interface ${n} extends View {`),this.indent_in(),this.formatJSDoc([`The unique ID of this view.`]),this.write(`readonly id: '${t.id}'`),this.formatJSDoc([`The name of the view.`]),this.write(`readonly name: '${t.name}'`),this.formatJSDoc([`Description of the view, if any.`]),this.write(`readonly description: ${t.description?`'${t.description}'`:`null`}`),this.formatJSDoc([`The type of the view, such as Grid, Calendar, or Kanban.`]),this.write(`readonly type: 'grid' | 'form' | 'calendar' | 'gallery' | 'kanban' | 'map' | 'timeline' | 'gantt' | 'list'`),this.formatJSDoc([`Select records from the view. This action is asynchronous.`,`The view's filters apply, and only the fields the view shows are returned, even`,`when named in fields. Use table.selectRecordAsync to read a field the view hides.`,``,`@param options - Query options including fields, sorts, and pagination`]),this.writeQueryMethods(`${this.pascalCase(e,`table`)}Table`,`view`),this.formatJSDoc([`Select a single record from the view. This action is asynchronous.`,`The view's filters apply, and only the fields the view shows are returned, even`,`when named in fields. Use table.selectRecordAsync to read a field the view hides.`,``,`@param recordId - ID of the record to fetch`,`@param options - Options for selecting fields`]),this.writeSelectRecordAsync(`${this.pascalCase(e,`table`)}Table`),this.indent_out(),this.write(`}`),this.write(``)}generateTableInterface(e){let t=this.pascalCase(e.name,`table`),n=`${t}Table`;this.write(`declare interface ${n} extends Table {`),this.indent_in(),this.formatJSDoc([`The ID of this table.`]),this.write(`readonly id: '${e.id}'`),this.formatJSDoc([`The name of the table.`]),this.write(`readonly name: '${e.name}'`),this.formatJSDoc([`The views in this table.`]),this.write(`readonly views: [${e.views.map(e=>`${t}Table_${this.pascalCase(e.name,`view`)}View`).join(`, `)}]`),this.formatJSDoc([`The fields in this table. The order is arbitrary, since fields are only ordered in the context of a`,`specific view.`]),this.write(`readonly fields: [${this.sortFieldsReadonlyLast(e.fields).map(e=>`${t}Table_${this.pascalCase(e.name,`field`)}Field`).join(`, `)}]`),this.formatJSDoc([`Select records from the table. This action is asynchronous.`,`Always includes primary key and primary value fields in results.`]),this.writeQueryMethods(n,`table`),this.formatJSDoc([`Select a single record from the table. This action is asynchronous.`,`Always includes primary key and primary value fields in results.`]),this.writeSelectRecordAsync(n);let r=(e,t)=>{let n=e=>`${this.getFieldValueType(e,t)}${t?` | null`:``}`;return`{
      ${this.sortFieldsReadonlyLast(e).filter(e=>!e.system&&!(t&&this.readOnlyFieldTypes.has(e.type))).map(e=>`['${e.name}']?: ${n(e)}
      ${e.id}?: ${n(e)}`).join(`
      `)}
    }`};this.formatJSDoc([`Creates a new record with the specified field values.`,`Field values can be referenced by either field name or ID.`,`This action is asynchronous.`,``,`@param data - Record data with field values`,`@returns ID of created record`]),this.write(`createRecordAsync(data: ${r(e.fields,!0)}): Promise<string>`),this.formatJSDoc([`Creates any number of records with the specified field values.`,`Field values can be referenced by either field name or ID.`,`This action is asynchronous.`,``,`Records are sent 10 per request, in order. Batches are not atomic together:`,"if one fails, `error.details.completedIds` lists the records already created.",``,`@param data - Array of record data with field values`,`@returns Array of created record IDs`]),this.write(`createRecordsAsync(data: Array<{fields: ${r(e.fields,!0)}}>): Promise<string[]>`);let i=`${t}Table_Record`;this.formatJSDoc([`Updates field values for a record.`,`Field values can be referenced by either field name or ID.`,`This action is asynchronous.`,``,`@param recordId - ID of record to update`,`@param data - New field values`,"@returns The record as saved, or `null` if it is not readable afterwards"]),this.write(`updateRecordAsync(recordOrRecordId: ${i} | any, data: ${r(e.fields,!0)}): Promise<${i} | null>`),this.formatJSDoc([`Updates field values for any number of records.`,`Field values can be referenced by either field name or ID.`,`This action is asynchronous.`,``,`Records are sent 10 per request, in order. Batches are not atomic together:`,"if one fails, `error.details.completedIds` lists the records already updated.",``,`@param data - Array of record updates`,`@returns The records as saved`]),this.write(`updateRecordsAsync(data: Array<{id: string | ${i}, fields: ${r(e.fields,!0)}}>): Promise<${i}[]>`),this.formatJSDoc([`Creates or updates records matched on 1–3 fields, 10 per request.`,"Batches are not atomic together: if one fails, `error.details.completedIds` lists the records already written.",``,`@example await table.upsertRecordsAsync([{ fields: { Email: 'a@b.co' } }], { matchOn: ['Email'] })`]);let a=`${t}Table_FieldName`;this.write(`upsertRecordsAsync(records: Array<{fields: ${r(e.fields,!0)}}>, options: { matchOn: [${a}] | [${a}, ${a}] | [${a}, ${a}, ${a}] }): Promise<Array<NcUpsertResult<${i}>>>`),this.formatJSDoc(["Links records to `record` through a Links field. Existing links stay."]);for(let t of this.linkMethodOverloads(e.name,e.fields,`linkRecordsAsync`,`record: ${i} | string | number, `))this.write(t);this.formatJSDoc(["Removes the given links from `record`. Other links stay."]);for(let t of this.linkMethodOverloads(e.name,e.fields,`unlinkRecordsAsync`,`record: ${i} | string | number, `))this.write(t);this.formatJSDoc(["Uploads a file into an Attachment field of `record`, after the files already there.",`Resolves to the record as saved.`]);for(let t of this.attachmentMethodOverloads(e.name,e.fields,`uploadAttachmentAsync`,`record: ${i} | string | number, `))this.write(t);this.formatJSDoc([`Delete a record from the table.`,`This action is asynchronous.`,``,`@param recordIdOrRecord - string or Record`]),this.write(`deleteRecordAsync(recordIdOrRecord: string | ${this.pascalCase(t,`table`)}Table_Record): Promise<void>`),this.formatJSDoc([`Delete records from the table.`,`This action is asynchronous.`,``,`@param recordIdOrRecord - Array of string or Record`]),this.write(`deleteRecordsAsync(recordIdOrRecords: Array<string | ${this.pascalCase(t,`table`)}Table_Record>): Promise<void>`),this.formatJSDoc([`Triggers an action for specified rows using a Button field.`,`This is useful for bulk processing button actions (such as AI generation) programmatically.`,`This action is asynchronous.`,``,`@param params - Action parameters`,`@param params.rowIds - Array of record IDs to process (max 25)`,`@param params.columnId - ID of the Button field to trigger`,`@returns Array of updated records`]),this.write(`generateRowsAsync(params: { rowIds: string[]; columnId: string }): Promise<${i}[]>`),this.write(`/**
   * Get a view in the table according to its id or name.
   */`),e.views.forEach(e=>{this.write(`getView(name: '${e.name}'): ${this.pascalCase(t,`table`)}Table_${this.pascalCase(e.name,`view`)}View;`)}),this.write(`getView(idOrName: string): View;`),this.write(`/**
   * Get a field in the table according to its id or name.
   */`),this.sortFieldsReadonlyLast(e.fields).forEach(e=>{this.write(`getField(name: '${e.name}'): ${this.pascalCase(t,`table`)}Table_${this.pascalCase(e.name,`field`)}Field;`)}),this.write(`getField(idOrName: string): Field;`),this.indent_out(),this.write(`}`),this.write(``)}generateBaseInterface(e){this.write(`declare interface Base {`),this.indent_in(),this.formatJSDoc([`The unique ID of your base.`]),this.write(`readonly id: '${e.id}'`),this.formatJSDoc([`The name of your base.`]),this.write(`readonly name: '${e.name}'`),this.formatJSDoc(`The users who have access to this base.`),this.write(`readonly activeCollaborators: ReadonlyArray<Collaborator>`),this.formatJSDoc(`The tables in this base.`);let t=e.tables.map(e=>`${this.pascalCase(e.name,`table`)}Table`);this.write(`readonly tables: [${t.join(`, `)}]`),this.formatJSDoc(`Get a table from the base according to its ID or name.`);for(let t of e.tables){let e=`${this.pascalCase(t.name,`table`)}Table`;this.write(`getTable(name: '${t.name}' | '${t.id}'): ${e}`)}this.write(`getTable(idOrName: string): Table`),this.formatJSDoc(`Get a user from the base according to their ID, name, or email.`),this.write(`getCollaborator(idOrEmailOrName: string): Collaborator`);for(let t of e.collaborators)this.write(`getCollaborator(email: '${t.email}'): Collaborator`),this.write(`getCollaborator(id: '${t.id}'): Collaborator`),t.display_name&&this.write(`getCollaborator(name: '${t.display_name}'): Collaborator`);this.formatJSDoc([`Create a new table in the base.`,`@param name Name of the table`,`@param fields of the table`,`@returns Promise resolving to the newly created Table`]),this.write(`createTableAsync(name: string, fields: Array<{`),this.indent_in(),this.write(`[T in UITypes]: {`),this.formatJSDoc([`The name for the field`]),this.write(`name: string;`),this.formatJSDoc([`The type of field to create`]),this.write(`type: T;`),this.formatJSDoc([`Optional description for the field`]),this.write(`description?: string | null;`),this.formatJSDoc([`Optional default value for the field`]),this.write(`default_value?: any;`),this.formatJSDoc([`Type-specific options for the field`]),this.write(`options?: FieldOptionsWriteFormat<T>;`),this.indent_out(),this.write(`}`),this.write(`}[UITypes]>): Promise<Table>`),this.indent_out(),this.write(`}`)}generateInputInterfaceForWorkflow(t,r,i){this.write(`declare var input: {`),this.indent_in(),this.formatJSDoc([`Your scripting automation action can use inputs that are passed to it using the built-in input object. Click '+ Add property' within 'Script input' and specify the keys and values of your input. Keys must be string literals, while values may use template expressions which allow you to refer to the results of previous automation steps.`,`It returns an object with all input keys mapped to their corresponding values.`]),r&&Object.keys(r).length>0&&i?(this.write(`config: () => {`),this.indent_in(),Object.entries(r).forEach(([t,r])=>{let a=e(r,i),o;if(a)o=this.generateTypeFromVariableDefinition(a,!0);else{let e=n(r,i);o=e?this.mapDataTypeToTypeScript(e):this.detectPlainValueType(r)}this.formatJSDoc([`Variable: ${t}`]);let s=this.escapeForTsPropertyName(t);this.write(`${s}: ${o};`)}),this.indent_out(),this.write(`}`)):this.write(`config: () => any`),this.indent_out(),this.write(`}`),this.indent_out()}generateInputInterface(e){this.write(`declare var input: {`),this.indent_in(),this.formatJSDoc([`Define settings using the input.config() method. This should only be called once, at the top of your script. `,`It returns the values that have been filled in by the users of your script.`]),this.write(`config: {`),this.indent_in(),this.formatJSDoc([`Configure the script's input form.`,`@param settings Settings for your script.`,`@param settings.title Title of your script.`,`@param settings.description Optional. Description of what your script does. Markdown is partially supported (e.g. for links)`,`@param settings.items Optional. List of items used to generate the script settings UI`,`@returns An object containing the configured values, keyed by their setting identifiers`]),this.write(`(settings: {`),this.indent_in(),this.write(`title: string;`),this.write(`description?: string;`),this.write(`items?: Array<ConfigItem>;`),this.indent_out(),this.write(`}): Record<string, Table | View | Field | string | number>;`),this.formatJSDoc([`Defines a setting for a Table.`,`@param key A unique identifier for the table.`,`@param options Optional. Options for the table setting`,`@param options.label Optional. Label for the table picker.`,`@param options.description Optional. Description for the table picker.`,`@param options.default Optional. Default table ID to pre-select.`]),this.write(`table(key: string, options?: {`),this.indent_in(),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`default?: string;`),this.indent_out(),this.write(`}): ConfigItem;`),this.formatJSDoc([`Defines a setting for a Field.`,`Requires that a valid parentTable has already been defined as a previous setting.`,`@param key A unique identifier for the field.`,`@param options Optional. Options for the field setting`,`@param options.label Optional. Label for the field picker.`,`@param options.description Optional. Description for the field picker.`,`@param options.parentTable The key for a previously-defined table setting.`,`@param options.default Optional. Default field ID to pre-select.`]),this.write(`field(key: string, options: {`),this.indent_in(),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`parentTable: string;`),this.write(`default?: string;`),this.indent_out(),this.write(`}): ConfigItem;`),this.formatJSDoc([`Defines a setting for a View.`,`Requires that a valid parentTable has already been defined as a previous setting.`,`@param key A unique identifier for the view.`,`@param options Optional. Options for the view setting`,`@param options.label Optional. Label for the view picker.`,`@param options.description Optional. Description for the view picker.`,`@param options.parentTable The key for a previously-defined table setting.`,`@param options.default Optional. Default view ID to pre-select.`]),this.write(`view(key: string, options: {`),this.indent_in(),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`parentTable: string;`),this.write(`default?: string;`),this.indent_out(),this.write(`}): ConfigItem;`),this.formatJSDoc([`Defines a setting for a text variable.`,`@param key A unique identifier for the text setting.`,`@param options Optional. Options for the text setting.`,`@param options.label Optional. Label for the text input.`,`@param options.description Optional. Description for the text input.`,`@param options.default Optional. Default text value to pre-fill.`]),this.write(`text(key: string, options?: {`),this.indent_in(),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`default?: string;`),this.indent_out(),this.write(`}): ConfigItem;`),this.formatJSDoc([`Defines a setting for a number variable`,`@param key A unique identifier for the number setting.`,`@param options Optional. Options for the number setting.`,`@param options.label Optional. Label for the number input.`,`@param options.description Optional. Description for the number input.`,`@param options.default Optional. Default number value to pre-fill.`]),this.write(`number(key: string, options?: {`),this.indent_in(),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`default?: number;`),this.indent_out(),this.write(`}): ConfigItem;`),this.formatJSDoc([`Defines a setting for a select option.`,`The value returned will be the string value of the currently selected option.`,`@param key A unique identifier for the select setting.`,`@param options Options for the select setting.`,`@param options.label Optional. Label for the dropdown menu.`,`@param options.description Optional. Description for the dropdown menu.`,`@param options.options List of options for the dropdown menu.`,`@param options.options.value Returned value for a given select option. Will also be used as the option label if no label is defined.`,`@param options.options.label Optional. Label for a given select option.`,`@param options.default Optional. Default option value to pre-select. Must be one of the defined option values.`]),this.write(`select(key: string, options: {`),this.indent_in(),this.write(`options: Array<{value: string, label?: string}>;`),this.write(`label?: string;`),this.write(`description?: string;`),this.write(`default?: string;`),this.indent_out(),this.write(`}): ConfigItem;`),this.indent_out(),this.write(`};`),this.formatJSDoc([`Prompts the user to enter text.`,`This is an asynchronous operation that should be used with await.`,`@param label Label explaining what the user should enter.`,`@param options Optional. Options for the text prompt.`,`@param options.defaultValue Optional. Default value for the text input.`,`@returns The text value entered by the user.`,``,`@example`,`let name = await input.textAsync('What is your name?', {defaultValue: 'Anonymous'});`,"output.text(`Your name is ${name}.`);"]),this.write(`textAsync(label: string, options?: {defaultValue?: string}): Promise<string>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a list of string options.`,`@param label - A label explaining what the user is choosing`,`@param options - Array of string options to choose from`,`@returns Promise resolving to the selected string option`]),this.write(`buttonsAsync<T extends string>(label: string, options: ReadonlyArray<T>): Promise<T>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a list of button options with primitive values.`,`@param label - A label explaining what the user is choosing`,`@param options - Array of button options with primitive values`,`@returns Promise resolving to the selected option's value`]),this.write(`buttonsAsync<T extends string | number | boolean | null | undefined>(
    label: string, 
    options: ReadonlyArray<ButtonOption<T>>
  ): Promise<T>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a list of button options with any value type.`,`@param label - A label explaining what the user is choosing`,`@param options - Array of button options`,`@returns Promise resolving to the selected option's value`]),this.write(`buttonsAsync<T>(label: string, options: ReadonlyArray<ButtonOption<T>>): Promise<T>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a mixed list of string options and button options with primitive values.`,`@param label - A label explaining what the user is choosing`,`@param options - Mixed array of strings and button options`,`@returns Promise resolving to either a string or the selected option's value`]),this.write(`buttonsAsync<T1 extends string, T2 extends string | number | boolean | null | undefined>(
    label: string, 
    options: ReadonlyArray<T1 | ButtonOption<T2>>
  ): Promise<T1 | T2>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a mixed list of string options and button options with any value type.`,`@param label - A label explaining what the user is choosing`,`@param options - Mixed array of strings and button options`,`@returns Promise resolving to either a string or the selected option's value`]),this.write(`buttonsAsync<T1 extends string, T2>(
    label: string, 
    options: ReadonlyArray<T1 | ButtonOption<T2>>
  ): Promise<T1 | T2>;`),this.write(),this.formatJSDoc([`Prompts the user to choose from a mixed list of options.`,`@param label - A label explaining what the user is choosing`,`@param options - Mixed array of options`,`@returns Promise resolving to the selected value`]),this.write(`buttonsAsync(label: string, options: ReadonlyArray<string | ButtonOption<any>>): Promise<any>;`),this.formatJSDoc([`Prompts the user to import a file.`,`@param label - A label explaining what file being requested`,`@param options - Options for file import`,`@param options.allowedFileTypes - Which file types can be imported (e.g. '.xlsx', 'application/json', 'image/*')`,`@param options.hasHeaderRow - For spreadsheets, whether first row contains headers`,`@param options.useRawValues - For csv, whether to return raw string values`]),this.write(`fileAsync(label: string, options?: {
 /** If provided, restricts allowed file types (e.g. '.xlsx', 'application/json', 'image/*') */
 allowedFileTypes?: Array<string>;
 /** For spreadsheets, whether first row contains column headers */
 hasHeaderRow?: boolean; 
 /** For csv, whether to return raw string values vs parsed types */
 useRawValues?: boolean;
}): Promise<{
 /** The uploaded file */
 file: NcFile;
 /** 
  * Parsed contents for supported file types:
  * - For CSV with hasHeaderRow=true: Array of objects with column headers as keys
  * - For CSV with hasHeaderRow=false: Array of arrays (raw rows)
  * - For JSON: Parsed JSON object
  * - For text: Raw text content
  */
 parsedContents: any;
}>;`),this.formatJSDoc([`Prompts the user to import a file.`,`@param label - A label explaining what file being requested`,`@param options - Options for file upload`,`@param options.allowedFileTypes - Which file types can be imported (e.g. '.xlsx', 'application/json', 'image/*')`]),this.write(`uploadFileAsync(label: string, options?: {
 /** If provided, restricts allowed file types (e.g. '.xlsx', 'application/json', 'image/*') */
 allowedFileTypes?: Array<string>;
}): Promise<NocoDbFile[]>;`),this.formatJSDoc([`Prompts the user to select an option from a dropdown menu.`,`@param label - A label explaining what the user is selecting`,`@param options - Array of options to choose from`,`@param defaultValue - Optional. Default selected value`,`@returns Promise resolving to the selected option's value`]),this.write(`selectAsync<T extends string>(label: string, options: ReadonlyArray<T>, defaultValue?: T): Promise<T>;`),this.write(),this.formatJSDoc([`Prompts the user to select an option from a dropdown menu with custom labels and values.`,`@param label - A label explaining what the user is selecting`,`@param options - Array of options with labels and values`,`@param defaultValue - Optional. Default selected value`,`@returns Promise resolving to the selected option's value`]),this.write(`selectAsync<T>(label: string, options: Array<{
    label: string;
    value: T;
}>, defaultValue?: T): Promise<T>;`);let t=e.tables.map(e=>`${this.pascalCase(e.name,`table`)}Table`).join(` | `);this.formatJSDoc([`Prompts the user to select a table.`,`@param label - A label explaining what the user is selecting`,`@returns Promise<Table> Promise resolving to the selected table`,`@example`,`let table = await input.tableAsync('Select a table');`,"output.text(`You selected the table ${table.name}`);"]),this.write(`tableAsync(label: string): Promise<${t}>;`),this.formatJSDoc([`Prompts the user to select a table.`,`@param label - A label explaining what the user is selecting`,`@returns Promise<Table> Promise resolving to the selected table`,`@example`,`let table = await input.tableAsync('Select a table');`,"output.text(`You selected the table ${table.name}`);"]),this.write(`tableAsync(label: string): Promise<Table>;`);for(let t of e.tables){let e=this.pascalCase(t.name,`table`);this.formatJSDoc([`Prompts the user to select a view from the ${t.name} table.`,`@param label - A label explaining what the user is selecting`,`@param tableOrTableNameOrTableId - The table, table name, or table ID to select from`,`@returns Promise<View> Promise resolving to the selected view`,`@example`,`let view = await input.viewAsync('Select a view');`,"output.text(`You selected the view ${view.name}`);"]);let n=t.views.map(t=>`${e}Table_${this.pascalCase(t.name,`view`)}View`).join(` | `)||`never`;this.write(`viewAsync(label: string, tableOrTableNameOrTableId: ${e}Table | "${t.name}" | "${t.id}"): Promise<${n}>;`)}this.formatJSDoc([`Prompts the user to select a view from any table.`,`@param label - A label explaining what the user is selecting`,`@param tableOrTableNameOrTableId - The table, table name, or table ID to select from`,`@returns Promise resolving to the selected view`]),this.write(`viewAsync(label: string, tableOrTableNameOrTableId: Table | string): Promise<View>;`),this.write();for(let t of e.tables){let e=this.pascalCase(t.name,`table`),n=t.fields.map(t=>`${e}Table_${this.pascalCase(t.name,`field`)}Field`).join(` | `);this.formatJSDoc([`Prompts the user to select a field from the ${t.name} table.`,`@param label - A label explaining what the user is selecting`,`@param tableOrTableNameOrTableId - The table, table name, or table ID to select from`,`@returns Promise resolving to the selected field`]),this.write(`fieldAsync(label: string, tableOrTableNameOrTableId: ${e}Table | "${t.name}" | "${t.id}"): Promise<${n}>;`),this.write()}this.formatJSDoc([`Prompts the user to select a field from any table.`,`@param label - A label explaining what the user is selecting`,`@param tableOrTableNameOrTableId - The table, table name, or table ID to select from`,`@returns Promise resolving to the selected field`]),this.write(`fieldAsync(label: string, tableOrTableNameOrTableId: Table | string): Promise<Field>;`),this.write(),this.formatJSDoc([`Prompts the user to select a record from any source.`,`@param label - A label explaining what the user is selecting`,`@param source - The source to select from`,`@param options - Additional options for record selection`,`@returns Promise resolving to the selected record or null`]),this.write(`recordAsync(label: string, source: Table | View | RecordQueryResult | ReadonlyArray<NocoDBRecord>, options?: {`),this.indent_in(),this.write(`fields?: ReadonlyArray<Field | string>;`),this.indent_out(),this.write(`}): Promise<NocoDBRecord | null>;`);for(let t of e.tables){let e=this.pascalCase(t.name,`table`),n=t.fields.map(t=>`${e}Table_${this.pascalCase(t.name,`field`)}Field | "${t.name}" | "${t.id}"`).join(` | `);this.formatJSDoc([`Prompts the user to select a record from the ${t.name} table.`,`@param label - A label explaining what the user is selecting`,`@param source - The table to select from`,`@param options - Additional options for record selection`,`@returns Promise resolving to the selected record or null`]),this.write(`recordAsync(label: string, source: ${e}Table, options?: {
   fields?: ReadonlyArray<${n}>;
 }): Promise<${e}Table_Record | null>;`),this.write(),this.write(`recordAsync(label: string, source: ReadonlyArray<${e}Table_Record>, options?: {
   fields?: ReadonlyArray<${n}>;
 }): Promise<${e}Table_Record | null>;`),this.write(),this.write(`recordAsync(label: string, source: ${e}Table_RecordQueryResult, options?: {
   fields?: ReadonlyArray<${n}>;
 }): Promise<${e}Table_Record | null>;`),this.write();for(let r of t.views){let t=this.pascalCase(r.name,`view`);this.write(`recordAsync(label: string, source: ${e}Table_${t}View, options?: {
    fields?: ReadonlyArray<${n}>;
  }): Promise<${e}Table_Record | null>;`),this.write()}}this.indent_out(),this.write(`}`)}generateVariablesInterface(e=[]){let t=e=>(e||``).replace(/\r?\n/g,` `).replace(/\*\//g,`*\\/`).trim();this.write(`interface NcBaseVariables {`);let n=[];for(let r of e){if(!r.key)continue;n.push(r.key);let e=t(r.description);r.type===`secret`?this.is_workflow?(this.write(`  /** 🔒 ${r.key} is a secret, decrypted at runtime.${e?` ${e}.`:``} The value is redacted from console output. */`),this.write(`  get(key: '${r.key}'): string`)):(this.write(`  /**`),this.write(`   * 🔒 ${r.key} is a SECRET, not available in local runs.`),this.write(`   * Available when this script runs server-side: webhook scripts and workflow script nodes.`),e&&this.write(`   * ${e}`),this.write(`   * @deprecated Secret: server-side only (this call throws in local runs)`),this.write(`   */`),this.write(`  get(key: '${r.key}'): never`)):(this.write(`  /** ${r.key}${e?`: ${e}`:``} */`),this.write(`  get(key: '${r.key}'): string`))}this.write(`  get(key: string): string | undefined`),this.write(`  /** True when the variable exists AND has a value in this run context. */`),this.write(`  has(key: string): boolean`);let r=n.length?n.map(e=>`'${e}'`).join(` | `):`string`;this.write(`  /** Keys of every base variable. Secret names are listed in all contexts. */`),this.write(`  keys(): (${r})[]`),this.write(`}`),this.write(`declare const variables: NcBaseVariables`)}generateTypes(e,t,n,r){let i=e=>e.system||e.is_system_field,a=(e.tables??[]).map(e=>({...e,fields:(e.fields??[]).filter(e=>!i(e)),systemFields:(e.fields??[]).filter(i)}));this.tables=a;for(let e of a){this.write(`// Field interfaces for table: ${e.name}`);for(let t of this.sortFieldsReadonlyLast(e.fields))this.generateFieldInterface(e.name,t);this.write(`// Field names and filters for table: ${e.name}`),this.generateTableTypeAliases(e.name,e.fields,e.systemFields),this.write(`// NocoDBRecord and RecordQueryResult interfaces for table : ${e.name}`),this.generateRecordInterface(e.name,e.fields),this.write(`// View interfaces for table: ${e.name}`);for(let t of e.views)this.generateViewInterface(e.name,t);this.write(`// Table interface for table: ${e.name}`),this.generateTableInterface(e)}this.write(`// Base Interface interface: ${e.name}`);let o={...e,tables:a};return this.generateBaseInterface(o),this.write(`declare let base: Base`),this.write(`// Base variables`),this.generateVariablesInterface(r),this.is_workflow?(this.write(`// Input Interface`),this.generateInputInterfaceForWorkflow(o,t,n)):(this.write(`// Input Interface`),this.generateInputInterface(o)),this.output.join(`
`)}};export{m as t};;