import {
    buildModelsApiPath,
    fdaParamToUiValue,
    getSortLabel,
} from '../utility/marketplaceFilters';

describe('marketplaceFilters', () => {
    describe('fdaParamToUiValue', () => {
        it('maps boolean query strings to UI labels', () => {
            expect(fdaParamToUiValue('true')).toBe('Cleared');
            expect(fdaParamToUiValue('false')).toBe('Pending');
        });

        it('returns empty string for falsy values and passes through unknown values', () => {
            expect(fdaParamToUiValue('')).toBe('');
            expect(fdaParamToUiValue(null)).toBe('');
            expect(fdaParamToUiValue('Custom')).toBe('Custom');
        });
    });

    describe('buildModelsApiPath', () => {
        it('builds query string from searchParams and page', () => {
            const params = new URLSearchParams({
                'versions.fda': 'true',
                sort: '-sales',
                search: 'chest xray',
            });
            expect(buildModelsApiPath(params, 2)).toBe(
                '?versions.fda=true&sort=-sales&search=chest%20xray&page=2'
            );
        });

        it('maps legacy category param when categoryRel.name is absent', () => {
            const params = new URLSearchParams({ category: 'Radiology' });
            expect(buildModelsApiPath(params, 1)).toBe('?categoryRel.name=Radiology&page=1');
        });

        it('returns just page query when no filters are set', () => {
            const params = new URLSearchParams();
            expect(buildModelsApiPath(params, 1)).toBe('?page=1');
        });
    });

    describe('getSortLabel', () => {
        it('returns matching label for known sort values', () => {
            expect(getSortLabel('-createdAt')).toBe('Newest');
            expect(getSortLabel('-avgRating')).toBe('Highest Rated');
            expect(getSortLabel('')).toBe('Default');
        });

        it('returns the raw sort value when not found', () => {
            expect(getSortLabel('customSort')).toBe('customSort');
        });
    });
});
