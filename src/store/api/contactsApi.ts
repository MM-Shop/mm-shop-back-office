import { apiSlice } from './apiSlice';
import type { Contact, ContactKind, UpdateContactRequest } from '@/types/contact';

export const contactsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getContacts: build.query<Contact[], void>({
      query: () => ({ url: '/api/admin/contacts' }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((c) => ({ type: 'Contact' as const, id: c.kind })),
              { type: 'Contact' as const, id: 'LIST' },
            ]
          : [{ type: 'Contact' as const, id: 'LIST' }],
    }),
    updateContact: build.mutation<
      Contact,
      { kind: ContactKind; data: UpdateContactRequest }
    >({
      query: ({ kind, data }) => ({
        url: `/api/admin/contacts/${kind}`,
        method: 'PUT',
        data,
      }),
      invalidatesTags: (_r, _e, { kind }) => [
        { type: 'Contact', id: kind },
        { type: 'Contact', id: 'LIST' },
      ],
    }),
  }),
});

export const { useGetContactsQuery, useUpdateContactMutation } = contactsApi;
