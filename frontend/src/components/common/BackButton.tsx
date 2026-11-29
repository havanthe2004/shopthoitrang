import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
    label?: string;
    fallbackUrl?: string;
    className?: string;
    showLabel?: boolean;
    variant?: 'ghost' | 'pill' | 'subtle';
}

export const BackButton: React.FC<BackButtonProps> = ({
    label = "Quay lại",
    fallbackUrl,
    className = "",
    showLabel = true,
    variant = "subtle"
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleBack = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else if (fallbackUrl) {
            navigate(fallbackUrl);
        } else if (location.pathname.startsWith('/admin')) {
            navigate('/admin/dashboard');
        } else {
            navigate('/');
        }
    };

    const variantStyles = {
        subtle: "bg-slate-100/90 hover:bg-slate-200 text-slate-700 hover:text-black border border-slate-200/80 shadow-2xs hover:shadow-xs",
        ghost: "hover:bg-slate-100 text-slate-600 hover:text-black",
        pill: "bg-white hover:bg-neutral-900 text-neutral-800 hover:text-white border border-neutral-200/90 shadow-sm hover:shadow-md"
    };

    return (
        <button
            type="button"
            onClick={handleBack}
            className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 transform hover:-translate-x-0.5 active:translate-x-0 focus:outline-none ${variantStyles[variant]} ${className}`}
            title="Quay lại trang trước (Alt + ←)"
            aria-label="Quay lại trang trước"
        >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            {showLabel && <span>{label}</span>}
        </button>
    );
};

export default BackButton;
