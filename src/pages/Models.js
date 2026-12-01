
import Controls from '../components/Controls';
import Val from '../components/Val'
import Services from '../components/Services'
import marketingOpportunityBanner from '../assets/marketing_opportunity_banner.png'
import Header from '../components/layout/Header'
import { vals } from '../constants/marketingData';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useModelsCatalog } from '../hooks/useModelsCatalog';
import { searchBy } from '../utility/Consts';
import TopDevelopers from './TopDevelopers';
import { ModelsSEO } from '../lib/seo';


function Models({ modelsUpdated, onModelsUpdated, searchByVal, searchVal }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { models, isLoading, filterOptions, pagination, fetchModels } = useModelsCatalog(searchParams);

    const goUpHandler = () => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "smooth",
        });
    }
    useEffect(() => {
        goUpHandler()
    }, [models])

    useEffect(() => {
        if (modelsUpdated) {
            const next = new URLSearchParams();
            if (searchByVal && searchVal) {
                const match = searchBy.find((s) => s.name === searchByVal);
                const field = match?.field || 'search';
                next.set(field, searchVal.trim());
            }
            setSearchParams(next);
            onModelsUpdated(false)
        }
    }, [modelsUpdated, searchByVal, searchVal, setSearchParams, onModelsUpdated])


    const handlePageNumberChange = (page) => {
        if (page !== pagination.page) {
            fetchModels(page);
        }
    };

    const handlePageNext = () => {
        if (pagination.next_page) {
            fetchModels(pagination.page + 1);
        }
    };

    const handlePagePrevious = () => {
        if (pagination.prev_page) {
            fetchModels(pagination.page - 1);
        }
    };



    const isFiltered = Array.from(searchParams.keys()).some(k => k !== 'page' && k !== 'sort');

    let emptyStateTitle = isFiltered ? "No models match your current filters." : "No Available Models Yet..";
    let availableTitle = isFiltered ? "Available Models (Filtered)" : "Available Models..";

    return (
        <>
            <ModelsSEO />
            {/* <Header
                txt_1='The ModelLink'
                txt_2='Find the right AI models, right away'
                txt_3='You can search ,or filter based on your interests'
                banner={banner}
            /> */}
            <Controls filterOptions={filterOptions}>
                <Services
                    models={models}
                    isLoading={isLoading}
                    title={isLoading ? 'Loading models...' : (models.length === 0 ? emptyStateTitle : availableTitle)}
                    pagination={pagination}
                    onPageChange={handlePageNumberChange}
                    onPageNext={handlePageNext}
                    onPagePrevious={handlePagePrevious}
                />
            </Controls>
            <TopDevelopers />

            <Header
                title_1={'It’s Your'}
                title_2={'Time! 🚀'}
                txt_1={'Find a Real Opportunity for Your AI Model'}
                txt_3={"Showcase your AI model to developers, companies, and institutions actively seeking production-ready solutions. Join us as we empower AI practitioners and accelerate the path from model to market."}
                banner={marketingOpportunityBanner}
                action={true}
                actionTo={'/auth?mode=signup'}
                actionTitle={'Join Us Now'}
                reverse={true}
            />
            <Val products={vals} title={'A growing collection of production-ready AI models at your fingertips'} />
        </>
    )
}

export default Models
