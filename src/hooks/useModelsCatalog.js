import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { uiActions } from '../store/UI-slice';
import { getData, getAllModelsReq, getFiltersReq, getCategoriesReq } from '../lib/loaders';
import { buildModelsApiPath } from '../utility/marketplaceFilters';

export function useModelsCatalog(searchParams) {
    const [models, setModels] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        modalities: [],
        bodyParts: [],
        features: [],
        metrics: [],
        parentCategories: [],
    });
    const [pagination, setPagination] = useState({
        page: 1,
        total_pages: 1,
        next_page: false,
        prev_page: false,
        page_data_count: 0,
    });

    const dispatch = useDispatch();

    useEffect(() => {
        getFiltersReq()
            .then((res) => {
                const data = res.data?.data || {};
                setFilterOptions((prev) => ({
                    ...prev,
                    modalities: data.modalities || [],
                    bodyParts: data.bodyParts || [],
                    features: data.features || [],
                    metrics: data.metrics || [],
                }));
            })
            .catch((err) => {
                dispatch(uiActions.notificationDataChanged({
                    status: 'error',
                    title: 'Error',
                    message: err?.response?.data?.message || 'Failed to load marketplace filters',
                }));
                dispatch(uiActions.showNotification(true));
            });

        getCategoriesReq('?parentId=null&limit=100')
            .then((res) => {
                const cats = res.data?.data?.categories || [];
                setFilterOptions((prev) => ({
                    ...prev,
                    parentCategories: cats.map((c) => ({ name: c.name, slug: c.slug })),
                }));
            })
            .catch((err) => {
                dispatch(uiActions.notificationDataChanged({
                    status: 'error',
                    title: 'Error',
                    message: err?.response?.data?.message || 'Failed to load parent categories',
                }));
                dispatch(uiActions.showNotification(true));
            });
    }, [dispatch]);

    const fetchModels = useCallback((page = 1) => {
        const path = buildModelsApiPath(searchParams, page);
        const toastHandler = (toast) => {
            dispatch(uiActions.notificationDataChanged(toast));
        };
        const notificationState = (state) => {
            dispatch(uiActions.showNotification(state));
        };
        const gettingData = (data, res) => {
            setModels(data ? data : []);
            const p = res?.pagination || {};
            setPagination({
                page: p.page || 1,
                total_pages: p.total_pages || 1,
                next_page: Boolean(p.next_Page),
                prev_page: (p.page || 1) > 1,
                page_data_count: p.page_data_count ?? (data?.length || 0),
            });
        };
        getData(() => getAllModelsReq(path), toastHandler, setIsLoading, notificationState, gettingData, 'list of models!');
        dispatch(uiActions.showNotification(false));
    }, [searchParams, dispatch]);

    useEffect(() => {
        fetchModels(1);
    }, [fetchModels]);

    return {
        models,
        isLoading,
        filterOptions,
        pagination,
        fetchModels,
    };
}
