export type SpecUnit = string;

export interface SpecEntry {
  label: string;
  value: string | number;
  numericValue?: number;
  unit?: SpecUnit;
}

export type SpecMap = Record<string, SpecEntry>;

export interface ImageAttribution {
  license: string;
  sourceUrl: string;
  author?: string;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  icon: string;
  subcategories: { slug: string; name: string }[];
}

export interface SpecTemplateField {
  key: string;
  label: string;
  type: "number" | "text";
  unit?: string;
  placeholder?: string;
}

export interface Lineage {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  eraSpan: string;
  maker: string;
  categorySlug: string;
  subcategorySlug?: string;
  specTemplate: SpecTemplateField[];
}

export interface Artifact {
  slug: string;
  name: string;
  year: number;
  eraLabel: string;
  maker: string;
  designer?: string;
  summary: string;
  significance: string;
  imageUrl?: string;
  imageAttribution?: ImageAttribution;
  lineageSlug: string;
  categorySlug: string;
  orderIndex: number;
  specs: SpecMap;
}

export type DiffStatus = "unchanged" | "changed" | "added" | "removed";

export interface DiffRow {
  key: string;
  label: string;
  status: DiffStatus;
  values: Array<SpecEntry | null>;
  percentDelta: number | null;
  deltaLabel: string | null;
}

export type Role = "reader" | "contributor" | "curator" | "admin";

export type Permission =
  | "read_public"
  | "suggest_edits"
  | "create_artifacts"
  | "review_revisions"
  | "manage_users";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type RevisionType = "edit_artifact" | "create_artifact";
export type RevisionStatus = "pending" | "approved" | "rejected";

export interface RevisionPayload {
  name?: string;
  year?: number;
  eraLabel?: string;
  maker?: string;
  designer?: string;
  summary?: string;
  significance?: string;
  imageUrl?: string;
  specs?: SpecMap;
}

export interface Revision {
  id: string;
  type: RevisionType;
  status: RevisionStatus;
  lineageSlug: string;
  artifactSlug?: string;
  payload: RevisionPayload;
  rationale: string;
  imageAttribution?: ImageAttribution;
  submittedByEmail: string;
  submittedByName: string;
  createdAt: string;
  reviewedByEmail?: string;
  reviewedAt?: string;
  reviewNote?: string;
}
