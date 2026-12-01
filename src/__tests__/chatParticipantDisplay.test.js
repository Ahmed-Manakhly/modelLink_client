import {
    PLATFORM_SUPPORT_LABEL,
    buildPlatformSupportUser,
    dedupeChatsByCounterparty,
    getCounterpartyDisplayName,
    getCounterpartyProfileLink,
    isStaffRole,
    resolveCounterpartyUser,
} from '../utility/chatParticipantDisplay';

describe('chatParticipantDisplay', () => {
    describe('isStaffRole', () => {
        it('returns true for ADMIN and EMPLOYEE roles', () => {
            expect(isStaffRole('ADMIN')).toBe(true);
            expect(isStaffRole('EMPLOYEE')).toBe(true);
        });

        it('returns false for non-staff roles or undefined', () => {
            expect(isStaffRole('USER')).toBe(false);
            expect(isStaffRole('DEVELOPER')).toBe(false);
            expect(isStaffRole(undefined)).toBe(false);
        });
    });

    describe('buildPlatformSupportUser', () => {
        it('builds platform support user with default ADMIN role', () => {
            const user = buildPlatformSupportUser();
            expect(user.isPlatformAccount).toBe(true);
            expect(user.role).toBe('ADMIN');
            expect(user.org_username).toBe('ML');
        });

        it('preserves staff role from participantEmbed', () => {
            const user = buildPlatformSupportUser({ role: 'EMPLOYEE' });
            expect(user.role).toBe('EMPLOYEE');
        });
    });

    describe('resolveCounterpartyUser', () => {
        it('returns platform support user when embedded role is staff', () => {
            const resolved = resolveCounterpartyUser({ role: 'ADMIN' }, { id: 'u1', role: 'USER' });
            expect(resolved.isPlatformAccount).toBe(true);
        });

        it('returns platform support user when fetched user role is staff', () => {
            const resolved = resolveCounterpartyUser({ role: 'USER' }, { id: 'u1', role: 'EMPLOYEE' });
            expect(resolved.isPlatformAccount).toBe(true);
        });

        it('returns fetched user with isPlatformAccount=false for regular users', () => {
            const resolved = resolveCounterpartyUser({ id: 'u1' }, { id: 'u1', first_name: 'Ada', role: 'USER' });
            expect(resolved).toEqual({ id: 'u1', first_name: 'Ada', role: 'USER', isPlatformAccount: false });
        });

        it('falls back to participantEmbed when fetchedUser is null', () => {
            const resolved = resolveCounterpartyUser({ id: 'u2', org_username: 'ada' }, null);
            expect(resolved).toEqual({ id: 'u2', org_username: 'ada', isPlatformAccount: false });
        });

        it('returns null when both participantEmbed and fetchedUser are missing', () => {
            expect(resolveCounterpartyUser(null, null)).toBeNull();
        });
    });

    describe('getCounterpartyDisplayName', () => {
        it('returns platform support label for platform accounts', () => {
            expect(getCounterpartyDisplayName({ isPlatformAccount: true })).toBe(PLATFORM_SUPPORT_LABEL);
        });

        it('returns full name when first_name and last_name exist', () => {
            expect(getCounterpartyDisplayName({ first_name: 'Ada', last_name: 'Lovelace' })).toBe('Ada Lovelace');
        });

        it('falls back to org_username or empty string', () => {
            expect(getCounterpartyDisplayName({ org_username: 'ada_org' })).toBe('ada_org');
            expect(getCounterpartyDisplayName(null)).toBe('');
        });
    });

    describe('getCounterpartyProfileLink', () => {
        it('returns profile path for regular users with id', () => {
            expect(getCounterpartyProfileLink({ id: '42', isPlatformAccount: false })).toBe('/profile/42');
        });

        it('returns null for platform accounts, missing id, or null user', () => {
            expect(getCounterpartyProfileLink({ id: '42', isPlatformAccount: true })).toBeNull();
            expect(getCounterpartyProfileLink({ isPlatformAccount: false })).toBeNull();
            expect(getCounterpartyProfileLink(null)).toBeNull();
        });
    });

    describe('dedupeChatsByCounterparty', () => {
        it('keeps the most recently updated chat per counterparty', () => {
            const chats = [
                {
                    id: 'c1',
                    updatedAt: '2026-01-01T10:00:00Z',
                    participants: [{ userId: 'me' }, { userId: 'other1' }],
                },
                {
                    id: 'c2',
                    updatedAt: '2026-01-02T10:00:00Z',
                    participants: [{ userId: 'me' }, { userId: 'other1' }],
                },
                {
                    id: 'c3',
                    updatedAt: '2026-01-01T12:00:00Z',
                    participants: [{ userId: 'me' }, { userId: 'other2' }],
                },
            ];

            const result = dedupeChatsByCounterparty(chats, 'me');
            expect(result.map((c) => c.id)).toEqual(['c2', 'c3']);
        });

        it('returns input safely when chats is not an array or currentUserId is missing', () => {
            expect(dedupeChatsByCounterparty(null, 'me')).toEqual([]);
            expect(dedupeChatsByCounterparty([{ id: 'c1' }], '')).toEqual([{ id: 'c1' }]);
        });
    });
});
