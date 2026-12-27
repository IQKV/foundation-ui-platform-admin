import { t } from "@lingui/core/macro";
import { z } from "zod";
import type {
  BoardCreateRequest,
  BoardPatchRequest,
  ParticipantCreateRequest,
  ParticipantPatchRequest,
  PlanItemCreateRequest,
  PlanItemPatchRequest,
  BoardVenueAddRequest,
  SelectionUpsertRequest,
} from "@/shared/api";
import type { Board, Participant, PlanItem, BoardVenue } from "@/entities";

// ─── Board ────────────────────────────────────────────────────────────────────

export function buildBoardSchema() {
  return z.object({
    title: z
      .string()
      .min(1, t`Title is required`)
      .max(255, t`Title must be 255 characters or less`),
    eventContext: z.string(),
    branding: z.string(),
    formFields: z.string(),
  });
}

export type BoardFormValues = z.infer<ReturnType<typeof buildBoardSchema>>;

export function emptyBoardFormValues(): BoardFormValues {
  return { title: "", eventContext: "", branding: "", formFields: "" };
}

export function toBoardFormValues(board: Board): BoardFormValues {
  return {
    title: board.title,
    eventContext: board.eventContext ?? "",
    branding: board.branding ?? "",
    formFields: board.formFields ?? "",
  };
}

function nullIfBlank(v: string): string | null {
  return v.trim() === "" ? null : v.trim();
}

export function toBoardCreateRequest(values: BoardFormValues): BoardCreateRequest {
  return {
    title: values.title.trim(),
    eventContext: nullIfBlank(values.eventContext),
    branding: nullIfBlank(values.branding),
    formFields: nullIfBlank(values.formFields),
  };
}

export function toBoardPatchRequest(values: BoardFormValues): BoardPatchRequest {
  return toBoardCreateRequest(values);
}

// ─── Participant ──────────────────────────────────────────────────────────────

export function buildParticipantSchema() {
  return z.object({
    name: z.string().min(1, t`Name is required`),
    email: z
      .string()
      .min(1, t`Email is required`)
      .email(t`Enter a valid email address`),
    role: z.string(),
    emailGate: z.boolean(),
  });
}

export type ParticipantFormValues = z.infer<ReturnType<typeof buildParticipantSchema>>;

export function emptyParticipantFormValues(): ParticipantFormValues {
  return { name: "", email: "", role: "", emailGate: false };
}

export function toParticipantFormValues(p: Participant): ParticipantFormValues {
  return { name: p.name, email: p.email, role: p.role ?? "", emailGate: p.emailGate };
}

export function toParticipantCreateRequest(v: ParticipantFormValues): ParticipantCreateRequest {
  return {
    name: v.name.trim(),
    email: v.email.trim(),
    role: nullIfBlank(v.role),
    emailGate: v.emailGate,
  };
}

export function toParticipantPatchRequest(v: ParticipantFormValues): ParticipantPatchRequest {
  return { name: v.name.trim(), role: nullIfBlank(v.role), emailGate: v.emailGate };
}

// ─── Plan item ────────────────────────────────────────────────────────────────

export function buildPlanItemSchema() {
  return z.object({
    title: z.string().min(1, t`Title is required`),
    ownerSide: z.string().min(1, t`Owner side is required`),
    dueDate: z.string(),
    done: z.boolean(),
    position: z.number().int().min(0).nullable(),
  });
}

export type PlanItemFormValues = z.infer<ReturnType<typeof buildPlanItemSchema>>;

export function emptyPlanItemFormValues(): PlanItemFormValues {
  return { title: "", ownerSide: "", dueDate: "", done: false, position: null };
}

export function toPlanItemFormValues(item: PlanItem): PlanItemFormValues {
  return {
    title: item.title,
    ownerSide: item.ownerSide,
    dueDate: item.dueDate ?? "",
    done: item.done,
    position: item.position,
  };
}

export function toPlanItemCreateRequest(v: PlanItemFormValues): PlanItemCreateRequest {
  return {
    title: v.title.trim(),
    ownerSide: v.ownerSide.trim(),
    dueDate: nullIfBlank(v.dueDate),
    position: v.position,
  };
}

export function toPlanItemPatchRequest(v: PlanItemFormValues): PlanItemPatchRequest {
  return {
    title: v.title.trim(),
    ownerSide: v.ownerSide.trim(),
    dueDate: nullIfBlank(v.dueDate),
    done: v.done,
    position: v.position,
  };
}

// ─── Board venue ──────────────────────────────────────────────────────────────

export function buildBoardVenueSchema() {
  return z.object({
    venueId: z.string(),
    options: z.string(),
    media: z.string(),
    annotation: z.string(),
    position: z.number().int().min(0).nullable(),
  });
}

export type BoardVenueFormValues = z.infer<ReturnType<typeof buildBoardVenueSchema>>;

export function emptyBoardVenueFormValues(): BoardVenueFormValues {
  return { venueId: "", options: "", media: "", annotation: "", position: null };
}

export function toBoardVenueFormValues(bv: BoardVenue): BoardVenueFormValues {
  return {
    venueId: bv.venueId ?? "",
    options: bv.options ?? "",
    media: bv.media ?? "",
    annotation: bv.annotation ?? "",
    position: bv.position,
  };
}

export function toBoardVenueAddRequest(v: BoardVenueFormValues): BoardVenueAddRequest {
  return {
    venueId: nullIfBlank(v.venueId),
    options: nullIfBlank(v.options),
    media: nullIfBlank(v.media),
    annotation: nullIfBlank(v.annotation),
    position: v.position,
  };
}

// ─── Selection ────────────────────────────────────────────────────────────────

export function buildSelectionSchema() {
  return z.object({
    boardVenueId: z.string().min(1, t`Board venue is required`),
    participantId: z.string().min(1, t`Participant is required`),
    state: z.string().min(1, t`State is required`),
  });
}

export type SelectionFormValues = z.infer<ReturnType<typeof buildSelectionSchema>>;

export function emptySelectionFormValues(): SelectionFormValues {
  return { boardVenueId: "", participantId: "", state: "" };
}

export function toSelectionUpsertRequest(v: SelectionFormValues): SelectionUpsertRequest {
  return { boardVenueId: v.boardVenueId, participantId: v.participantId, state: v.state };
}
