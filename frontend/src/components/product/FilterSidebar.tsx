import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategoryTree } from '../../services/categoryService';
import { getBrandsAPI, getFitsAPI, type Brand, type Fit } from '../../services/productService';
import {
    SlidersHorizontal,
    ChevronRight,
    RotateCcw,
    Layers,
    Tag
} from 'lucide-react';

interface FilterProps {
    searchParams: URLSearchParams;
    setSearchParams: (params: URLSearchParams) => void;
    onCloseMobile?: () => void;
}

const FilterSidebar = ({ searchParams, setSearchParams, onCloseMobile }: FilterProps) => {
    const { slug } = useParams();
    const [categories, setCategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [fits, setFits] = useState<Fit[]>([]);
    const [customMin, setCustomMin] = useState(searchParams.get('minPrice') || '');
    const [customMax, setCustomMax] = useState(searchParams.get('maxPrice') || '');

    useEffect(() => {
        setCustomMin(searchParams.get('minPrice') || '');
        setCustomMax(searchParams.get('maxPrice') || '');
    }, [searchParams]);

    useEffect(() => {
        const fetchFilters = async () => {
            try {
                const [data, brandList, fitList] = await Promise.all([
                    getCategoryTree(),
                    getBrandsAPI(),
                    getFitsAPI()
                ]);
                setCategories(data || []);
                setBrands(brandList || []);
                setFits(fitList || []);
            } catch (err) {
                console.error("Lỗi lấy dữ liệu tại Sidebar:", err);
            }
        };
        fetchFilters();
    }, []);

    const handleApplyCustomPrice = (e: React.FormEvent) => {
        e.preventDefault();
        const next = new URLSearchParams(searchParams);
        if (customMin) next.set('minPrice', customMin);
        else next.delete('minPrice');

        if (customMax) next.set('maxPrice', customMax);
        else next.delete('maxPrice');

        setSearchParams(next);
        if (onCloseMobile) onCloseMobile();
    };

    const currentBrand = searchParams.get('brand') || '';
    const currentFit = searchParams.get('fit') || '';

    const handleBrandFilter = (brandName: string) => {
        const next = new URLSearchParams(searchParams);
        if (currentBrand === brandName) {
            next.delete('brand');
        } else {
            next.set('brand', brandName);
        }
        setSearchParams(next);
        if (onCloseMobile) onCloseMobile();
    };

    const handleFitFilter = (fitType: string) => {
        const next = new URLSearchParams(searchParams);
        if (currentFit === fitType) {
            next.delete('fit');
        } else {
            next.set('fit', fitType);
        }
        setSearchParams(next);
        if (onCloseMobile) onCloseMobile();
    };

    const handleClearAll = () => {
        const next = new URLSearchParams(searchParams);
        next.delete('minPrice');
        next.delete('maxPrice');
        next.delete('sort');
        next.delete('brand');
        next.delete('fit');
        setCustomMin('');
        setCustomMax('');
        setSearchParams(next);
        if (onCloseMobile) onCloseMobile();
    };

    const hasActiveFilters = Boolean(
        searchParams.get('minPrice') || searchParams.get('maxPrice') || searchParams.get('sort') || searchParams.get('brand') || searchParams.get('fit')
    );

    return (
        <div className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs space-y-7 sticky top-28">
            
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2 text-neutral-900 font-bold text-xs uppercase tracking-wider">
                    <SlidersHorizontal className="w-4 h-4 text-red-600" />
                    <span>Bộ lọc tìm kiếm</span>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                    >
                        <RotateCcw className="w-3 h-3" />
                        <span>Đặt lại</span>
                    </button>
                )}
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    <Layers className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Danh mục</span>
                </div>

                <div className="space-y-1 text-xs">
                    {categories.map((cat) => {
                        const isParentActive = slug === cat.slug;
                        const hasActiveChild = cat.children?.some((c: any) => c.slug === slug);
                        const isExpanded = isParentActive || hasActiveChild;

                        return (
                            <div key={cat.categoryId} className="space-y-1">
                                <Link
                                    to={`/category/${cat.slug}`}
                                    onClick={() => onCloseMobile && onCloseMobile()}
                                    className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${
                                        isParentActive
                                            ? 'bg-neutral-900 text-white font-bold shadow-xs'
                                            : hasActiveChild
                                            ? 'bg-neutral-100 text-neutral-900 font-bold'
                                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                                    }`}
                                >
                                    <span>{cat.name}</span>
                                    <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
                                        isParentActive ? 'text-white translate-x-0.5' : 'text-neutral-400'
                                    }`} />
                                </Link>

                                {cat.children && cat.children.length > 0 && isExpanded && (
                                    <div className="pl-3 py-1 space-y-1 border-l-2 border-neutral-100 ml-3">
                                        {cat.children.map((sub: any) => {
                                            const isChildActive = slug === sub.slug;
                                            return (
                                                <Link
                                                    key={sub.categoryId}
                                                    to={`/category/${sub.slug}`}
                                                    onClick={() => onCloseMobile && onCloseMobile()}
                                                    className={`block px-3 py-1.5 rounded-lg text-xs transition-colors ${
                                                        isChildActive
                                                            ? 'text-red-600 font-bold bg-red-50/70'
                                                            : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                                                    }`}
                                                >
                                                    {sub.name}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {brands.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                    <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-wider">
                        <span>Thương hiệu</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {brands.map((b) => {
                            const active = currentBrand === b.slug || currentBrand === b.name;
                            return (
                                <button
                                    key={b.brandId}
                                    type="button"
                                    onClick={() => handleBrandFilter(b.slug)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                                        active
                                            ? 'bg-neutral-900 text-white border-neutral-900 font-bold shadow-xs'
                                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300'
                                    }`}
                                >
                                    {b.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {fits.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                    <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-wider">
                        <span>Form dáng</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {fits.map((f) => {
                            const active = currentFit === f.slug || currentFit === f.name;
                            return (
                                <button
                                    key={f.fitId}
                                    type="button"
                                    onClick={() => handleFitFilter(f.slug)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                                        active
                                            ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300'
                                    }`}
                                >
                                    {f.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    <Tag className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Khoảng giá (₫)</span>
                </div>
                <form onSubmit={handleApplyCustomPrice} className="space-y-2">
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            placeholder="Từ"
                            value={customMin}
                            onChange={(e) => setCustomMin(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 rounded-lg border border-neutral-200 focus:bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                        />
                        <span className="text-neutral-400 text-xs">-</span>
                        <input
                            type="number"
                            placeholder="Đến"
                            value={customMax}
                            onChange={(e) => setCustomMax(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 rounded-lg border border-neutral-200 focus:bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                        Áp dụng giá
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FilterSidebar;