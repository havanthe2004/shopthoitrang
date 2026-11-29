import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const GlobalFloatingBackButton: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const isHiddenPage = location.pathname === '/' || location.pathname === '/admin/login';

    const handleGoBack = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            if (location.pathname.startsWith('/admin')) {
                navigate('/admin/dashboard');
            } else {
                navigate('/');
            }
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName)) {
                return;
            }

            if (e.altKey && e.key === 'ArrowLeft') {
                e.preventDefault();
                handleGoBack();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [location.pathname]);

    if (isHiddenPage) {
        return null;
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="fixed bottom-6 left-6 z-[950]"
            >
                <button
                    type="button"
                    onClick={handleGoBack}
                    className="w-10 h-10 rounded-full bg-white/95 hover:bg-neutral-900 text-neutral-700 hover:text-white border border-neutral-200/90 shadow-md hover:shadow-xl backdrop-blur-md flex items-center justify-center transition-all duration-200 transform hover:-translate-x-0.5 active:scale-95 focus:outline-none"
                    title="Quay lại trang trước"
                    aria-label="Quay lại trang trước"
                >
                    <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </button>
            </motion.div>
        </AnimatePresence>
    );
};

export default GlobalFloatingBackButton;
