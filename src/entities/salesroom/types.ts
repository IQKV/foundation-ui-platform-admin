/** Full board record (`BoardResponse`). */
export interface Board {
  id: string;
  slug: string;
  shareToken: string | null;
  title: string;
  status: BoardStatus;
  eventContext: string | null;
  branding: string | null;
  formFields: string | null;
  selectedVenueId: string | null;
  createdBy: string;
  sharedAt: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type BoardStatus = "DRAFT" | "SHARED" | "APPROVED" | "ARCHIVED";

export interface BoardListResponse {
  items: Board[];
  totalElements: number;
}

/** Board-venue join record (`BoardVenueResponse`). */
export interface BoardVenue {
  id: string;
  boardId: string;
  venueId: string | null;
  venueSnapshot: string | null;
  options: string | null;
  media: string | null;
  annotation: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

/** Participant on a board (`ParticipantResponse`). */
export interface Participant {
  id: string;
  boardId: string;
  name: string;
  email: string;
  role: string | null;
  emailGate: boolean;
  openedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Plan-of-record item (`PlanItemResponse`). */
export interface PlanItem {
  id: string;
  boardId: string;
  title: string;
  ownerSide: string;
  dueDate: string | null;
  done: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export type SelectionState = "FAVOURITE" | "MAYBE" | "REJECTED" | "CHOSEN";

/** Venue selection by a participant (`SelectionResponse`). */
export interface Selection {
  id: string;
  boardId: string;
  boardVenueId: string;
  participantId: string;
  state: SelectionState;
  createdAt: string;
  updatedAt: string;
}
