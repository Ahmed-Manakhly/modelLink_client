import { getPayoutStatusLabel, isPayoutReady } from '../utility/stripeHelpers';

describe('stripeHelpers', () => {
    describe('isPayoutReady', () => {
        it('returns true when both stripeChargesEnabled and stripeDetailsSubmitted are true', () => {
            expect(isPayoutReady({ stripeChargesEnabled: true, stripeDetailsSubmitted: true })).toBe(true);
        });

        it('returns false when stripeChargesEnabled is false', () => {
            expect(isPayoutReady({ stripeChargesEnabled: false, stripeDetailsSubmitted: true, stripeAccountId: 'acct_123' })).toBe(false);
        });

        it('returns false when stripeDetailsSubmitted is false', () => {
            expect(isPayoutReady({ stripeChargesEnabled: true, stripeDetailsSubmitted: false, stripeAccountId: 'acct_123' })).toBe(false);
        });

        it('falls back to stripeAccountId presence when flags are undefined', () => {
            expect(isPayoutReady({ stripeAccountId: 'acct_123' })).toBe(true);
            expect(isPayoutReady({})).toBe(false);
            expect(isPayoutReady()).toBe(false);
        });
    });

    describe('getPayoutStatusLabel', () => {
        it('returns enabled label when payout is ready', () => {
            expect(getPayoutStatusLabel({ stripeChargesEnabled: true, stripeDetailsSubmitted: true })).toBe('Payouts enabled');
        });

        it('returns setup prompt label when payout is not ready', () => {
            expect(getPayoutStatusLabel({})).toBe('Complete Stripe setup to request payouts');
        });
    });
});
