import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { uiActions } from '../store/UI-slice';
import { getData, getAllModelsReq, getPublicDevelopersReq, getFiltersReq, getCategoriesReq } from '../lib/loaders';
import { mapParentCategoriesToHomeCards } from '../lib/categoryHelpers';

const OVERALL_TRENDING_QUERY = '?status=PUBLISHED&sort=-sales,-views&limit=10&';
const FEATURED_MODELS_QUERY = '?status=PUBLISHED&featured=true&sort=-avgRating,-sales&limit=6&';
const PUBLISHED_MODELS_QUERY = '?status=PUBLISHED&limit=500&';
const TOP_CATEGORY_SECTION_COUNT = 4;

const buildCategoryTrendingQuery = (slug) =>
    `?status=PUBLISHED&categoryRel.slug=${encodeURIComponent(slug)}&sort=-sales,-avgRating&limit=6&`;

export function useHomeData(modelsUpdated, onModelsUpdated) {
    const [models, setModels] = useState([]);
    const [featuredModels, setFeaturedModels] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [categoryTrendingSections, setCategoryTrendingSections] = useState([]);
    const [topCategoryCards, setTopCategoryCards] = useState([]);
    const dispatch = useDispatch();

    const loadCategoryMarketplaceData = useCallback(async () => {
        try {
            const [filtersRes, parentsRes, publishedRes] = await Promise.all([
                getFiltersReq(),
                getCategoriesReq('?parentId=null&limit=100'),
                getAllModelsReq(PUBLISHED_MODELS_QUERY),
            ]);

            const subcategories = filtersRes.data?.data?.categories || [];
            const parents = parentsRes.data?.data?.categories || [];
            const publishedModels = publishedRes.data?.data?.models || [];

            const countBySlug = {};
            publishedModels.forEach((model) => {
                const slug = model?.categoryRel?.slug;
                if (slug) countBySlug[slug] = (countBySlug[slug] || 0) + 1;
            });

            const topSubcategories = subcategories
                .map((category) => ({
                    slug: category.slug,
                    name: category.name,
                    count: countBySlug[category.slug] || 0,
                }))
                .filter((category) => category.slug && category.count > 0)
                .sort((a, b) => b.count - a.count)
                .slice(0, TOP_CATEGORY_SECTION_COUNT);

            const parentCount = {};
            subcategories.forEach((category) => {
                const parentSlug = category.parent?.slug;
                if (parentSlug) {
                    parentCount[parentSlug] = (parentCount[parentSlug] || 0) + (countBySlug[category.slug] || 0);
                }
            });

            const sortedParentCards = mapParentCategoriesToHomeCards(parents)
                .map((parent) => ({ ...parent, modelCount: parentCount[parent.slug] || 0 }))
                .filter((parent) => parent.modelCount > 0)
                .sort((a, b) => b.modelCount - a.modelCount);

            setTopCategoryCards(sortedParentCards);

            const sectionResults = await Promise.all(
                topSubcategories.map(async ({ slug, name }) => {
                    try {
                        const res = await getAllModelsReq(buildCategoryTrendingQuery(slug));
                        const sectionModels = res.data?.data?.models || [];
                        return sectionModels.length ? { slug, name, models: sectionModels } : null;
                    } catch {
                        return null;
                    }
                })
            );

            setCategoryTrendingSections(sectionResults.filter(Boolean));
        } catch {
            setCategoryTrendingSections([]);
            setTopCategoryCards([]);
        }
    }, []);

    const loadHomeData = useCallback((showLoading = true) => {
        const toastHandler = (toast) => {
            dispatch(uiActions.notificationDataChanged(toast));
        };
        const loadingState = showLoading
            ? (state) => dispatch(uiActions.showLoading(state))
            : () => {};
        const notificationState = (state) => {
            dispatch(uiActions.showNotification(state));
        };
        const gettingData = (data) => {
            setModels(data ? data : []);
        };

        getData(() => getAllModelsReq(OVERALL_TRENDING_QUERY), toastHandler, loadingState, notificationState, gettingData, 'list of models!');
        getData(() => getAllModelsReq(FEATURED_MODELS_QUERY), toastHandler, () => {}, () => {}, (data) => setFeaturedModels(data || []), 'featured models!');
        getData(() => getPublicDevelopersReq('limit=12&sort=-createdAt'), toastHandler, () => {}, () => {}, (data) => setDevelopers(data?.users || []), 'top developers!');
        loadCategoryMarketplaceData();
        dispatch(uiActions.showNotification(false));
    }, [dispatch, loadCategoryMarketplaceData]);

    useEffect(() => {
        loadHomeData(true);
    }, [loadHomeData]);

    useEffect(() => {
        if (modelsUpdated) {
            loadHomeData(true);
            onModelsUpdated(false);
        }
    }, [modelsUpdated, loadHomeData, onModelsUpdated]);

    return {
        models,
        featuredModels,
        developers,
        categoryTrendingSections,
        topCategoryCards,
        loadHomeData,
    };
}
