import { httpClient } from "./http-client";
import type {
  Board,
  BoardListResponse,
  BoardVenue,
  Participant,
  PlanItem,
  Selection,
} from "../../entities";

// ─── Request types ────────────────────────────────────────────────────────────

export interface BoardCreateRequest {
  title: string;
  eventContext?: string | null;
  branding?: string | null;
  formFields?: string | null;
}

export interface BoardPatchRequest {
  title?: string | null;
  eventContext?: string | null;
  branding?: string | null;
  formFields?: string | null;
}

export interface BoardVenueAddRequest {
  venueId?: string | null;
  options?: string | null;
  media?: string | null;
  annotation?: string | null;
  position?: number | null;
}

export interface BoardVenuePatchRequest {
  options?: string | null;
  media?: string | null;
  annotation?: string | null;
  position?: number | null;
}

export interface ParticipantCreateRequest {
  name: string;
  email: string;
  role?: string | null;
  emailGate?: boolean | null;
}

export interface ParticipantPatchRequest {
  name?: string | null;
  role?: string | null;
  emailGate?: boolean | null;
}

export interface PlanItemCreateRequest {
  title: string;
  ownerSide: string;
  dueDate?: string | null;
  position?: number | null;
}

export interface PlanItemPatchRequest {
  title?: string | null;
  ownerSide?: string | null;
  dueDate?: string | null;
  done?: boolean | null;
  position?: number | null;
}

export interface SelectionUpsertRequest {
  boardVenueId: string;
  participantId: string;
  state: string;
}

// ─── Response list wrappers ───────────────────────────────────────────────────

export interface BoardVenueListResponse {
  items: BoardVenue[];
}

export interface ParticipantListResponse {
  items: Participant[];
}

export interface PlanItemListResponse {
  items: PlanItem[];
}

export interface SelectionListResponse {
  items: Selection[];
}

// ─── Params ───────────────────────────────────────────────────────────────────

export interface ListBoardsParams {
  status?: string;
  limit?: number;
  offset?: number;
}

// ─── Path helpers ─────────────────────────────────────────────────────────────

const boards = (tenantKey: string) =>
  `/v1/salesroom/admin/${encodeURIComponent(tenantKey)}/boards`;

const board = (tenantKey: string, boardId: string) => `${boards(tenantKey)}/${boardId}`;

const venues = (tenantKey: string, boardId: string) => `${board(tenantKey, boardId)}/venues`;

const participants = (tenantKey: string, boardId: string) =>
  `${board(tenantKey, boardId)}/participants`;

const plan = (tenantKey: string, boardId: string) => `${board(tenantKey, boardId)}/plan`;

const selections = (tenantKey: string, boardId: string) =>
  `${board(tenantKey, boardId)}/selections`;

// ─── API ──────────────────────────────────────────────────────────────────────

export const salesroomApi = {
  // Boards
  listBoards: (tenantKey: string, params: ListBoardsParams = {}) =>
    httpClient.get<BoardListResponse>(boards(tenantKey), { params }).then((r) => r.data),

  getBoard: (tenantKey: string, boardId: string) =>
    httpClient.get<Board>(board(tenantKey, boardId)).then((r) => r.data),

  createBoard: (tenantKey: string, data: BoardCreateRequest) =>
    httpClient.post<Board>(boards(tenantKey), data).then((r) => r.data),

  patchBoard: (tenantKey: string, boardId: string, data: BoardPatchRequest) =>
    httpClient.patch<Board>(board(tenantKey, boardId), data).then((r) => r.data),

  deleteBoard: (tenantKey: string, boardId: string): Promise<void> =>
    httpClient.delete(board(tenantKey, boardId)).then(() => undefined),

  // Board venues
  listBoardVenues: (tenantKey: string, boardId: string) =>
    httpClient.get<BoardVenueListResponse>(venues(tenantKey, boardId)).then((r) => r.data),

  addBoardVenue: (tenantKey: string, boardId: string, data: BoardVenueAddRequest) =>
    httpClient.post<BoardVenue>(venues(tenantKey, boardId), data).then((r) => r.data),

  patchBoardVenue: (
    tenantKey: string,
    boardId: string,
    boardVenueId: string,
    data: BoardVenuePatchRequest,
  ) =>
    httpClient
      .patch<BoardVenue>(`${venues(tenantKey, boardId)}/${boardVenueId}`, data)
      .then((r) => r.data),

  removeBoardVenue: (tenantKey: string, boardId: string, boardVenueId: string): Promise<void> =>
    httpClient.delete(`${venues(tenantKey, boardId)}/${boardVenueId}`).then(() => undefined),

  // Participants
  listParticipants: (tenantKey: string, boardId: string) =>
    httpClient.get<ParticipantListResponse>(participants(tenantKey, boardId)).then((r) => r.data),

  createParticipant: (tenantKey: string, boardId: string, data: ParticipantCreateRequest) =>
    httpClient.post<Participant>(participants(tenantKey, boardId), data).then((r) => r.data),

  patchParticipant: (
    tenantKey: string,
    boardId: string,
    participantId: string,
    data: ParticipantPatchRequest,
  ) =>
    httpClient
      .patch<Participant>(`${participants(tenantKey, boardId)}/${participantId}`, data)
      .then((r) => r.data),

  deleteParticipant: (tenantKey: string, boardId: string, participantId: string): Promise<void> =>
    httpClient
      .delete(`${participants(tenantKey, boardId)}/${participantId}`)
      .then(() => undefined),

  // Plan items
  listPlanItems: (tenantKey: string, boardId: string) =>
    httpClient.get<PlanItemListResponse>(plan(tenantKey, boardId)).then((r) => r.data),

  createPlanItem: (tenantKey: string, boardId: string, data: PlanItemCreateRequest) =>
    httpClient.post<PlanItem>(plan(tenantKey, boardId), data).then((r) => r.data),

  patchPlanItem: (
    tenantKey: string,
    boardId: string,
    itemId: string,
    data: PlanItemPatchRequest,
  ) =>
    httpClient
      .patch<PlanItem>(`${plan(tenantKey, boardId)}/${itemId}`, data)
      .then((r) => r.data),

  deletePlanItem: (tenantKey: string, boardId: string, itemId: string): Promise<void> =>
    httpClient.delete(`${plan(tenantKey, boardId)}/${itemId}`).then(() => undefined),

  // Selections
  listSelections: (tenantKey: string, boardId: string) =>
    httpClient.get<SelectionListResponse>(selections(tenantKey, boardId)).then((r) => r.data),

  upsertSelection: (tenantKey: string, boardId: string, data: SelectionUpsertRequest) =>
    httpClient.post<Selection>(selections(tenantKey, boardId), data).then((r) => r.data),
};
