import { useEffect, useState } from 'react';
import { getPublicDevelopersReq } from '../lib/loaders';

export function useTopDevelopers(query = 'limit=50&sort=-createdAt') {
    const [developers, setDevelopers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;
        const fetchDevelopers = async () => {
            try {
                const res = await getPublicDevelopersReq(query);
                if (active) {
                    setDevelopers(res.data?.data?.users || []);
                }
            } catch (err) {
                if (active) {
                    setError(err.response?.data?.message || err.message || 'Failed to load developers.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchDevelopers();
        return () => {
            active = false;
        };
    }, [query]);

    return { developers, loading, error };
}
