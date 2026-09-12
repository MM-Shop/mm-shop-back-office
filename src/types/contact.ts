export const CONTACT_KINDS = ['phone', 'email', 'instagram', 'facebook'] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

export interface Contact {
  id: string;
  kind: ContactKind;
  value: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateContactRequest {
  value?: string;
  isVisible?: boolean;
}
