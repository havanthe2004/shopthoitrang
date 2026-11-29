import CategorySection from '../components/product/CategorySection';

const CategoryLevel1View = ({ category }: { category: any }) => {
    return (
        <div className="animate-in fade-in duration-500">
            <div className="relative w-full py-14 md:py-20 bg-gradient-to-r from-neutral-950 via-neutral-900 to-neutral-950 text-white overflow-hidden shadow-inner">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <span className="text-[11px] font-black tracking-[0.25em] text-neutral-400 uppercase mb-3 inline-block">
                        Danh Mục Thời Trang
                    </span>
                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-wider text-white drop-shadow-sm">
                        {category.name}
                    </h1>
                </div>
            </div>

            <div className="bg-white">
                {category.children?.map((sub: any) => (
                    <CategorySection
                        key={sub.categoryId}
                        parentCategory={{ ...category, children: [sub] }}
                    />
                ))}
            </div>
        </div>
    );
};

export default CategoryLevel1View;