import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    Copy,
    Check,
    ExternalLink,
    Store,
    MessageCircle,
    ShieldCheck,
    Truck,
    RefreshCw,
    ArrowRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import { getWebsiteConfig, type IWebsiteConfig } from '../services/configServise';

const DEFAULT_CONFIG: IWebsiteConfig = {
    siteName: 'FASHION STORE',
    email: 'support@fashionstore.com',
    phone: '0796419162',
    address: 'Số 12, Ngõ 28, Đường Tăng Thiết Giáp, Hà Nội '
};

const ContactPage = () => {
    const [config, setConfig] = useState<IWebsiteConfig>(DEFAULT_CONFIG);
    const [loading, setLoading] = useState(true);
    const [copiedField, setCopiedField] = useState<'phone' | 'email' | 'address' | null>(null);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const data = await getWebsiteConfig();
                if (data) {
                    setConfig({
                        siteName: data.siteName || DEFAULT_CONFIG.siteName,
                        email: data.email || DEFAULT_CONFIG.email,
                        phone: data.phone || DEFAULT_CONFIG.phone,
                        address: data.address || DEFAULT_CONFIG.address,
                    });
                }
            } catch (err) {
                console.error('Lỗi tải cấu hình website:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchConfig();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleCopy = async (value: string, field: 'phone' | 'email' | 'address', label: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            toast.success(`Đã sao chép ${label}`);
            setTimeout(() => setCopiedField(null), 2000);
        } catch {
            toast.error('Không thể sao chép vào bộ nhớ tạm');
        }
    };

    const zaloPhone = config.phone.replace(/[^0-9]/g, '');
    const mapSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.address)}`;
    const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(config.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

    return (
        <div className="bg-slate-50 min-h-screen pb-20">
            {/* Hero */}
            <div className="bg-neutral-950 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute top-0 right-1/4 w-[480px] h-[480px] bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/4 w-[380px] h-[380px] bg-neutral-800/30 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-5xl mx-auto relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold uppercase tracking-[0.2em] text-white/90 mb-5">
                        <Store className="w-3.5 h-3.5 text-red-400" />
                        <span>{config.siteName}</span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[1.15]">
                        Liên Hệ <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-300 to-white">Với Chúng Tôi</span>
                    </h1>

                    <p className="text-neutral-400 text-sm sm:text-base mt-4 max-w-2xl mx-auto leading-relaxed">
                        Đội ngũ chăm sóc khách hàng của <strong className="text-white">{config.siteName}</strong> luôn sẵn sàng hỗ trợ bạn về sản phẩm, đơn hàng và chính sách đổi trả.
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 space-y-8">
                {/* 4 Contact Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {/* Hotline */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
                                <Phone className="w-5 h-5" />
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                Hotline tư vấn
                            </p>
                            {loading ? (
                                <div className="h-6 w-32 bg-slate-200 animate-pulse rounded" />
                            ) : (
                                <a
                                    href={`tel:${config.phone}`}
                                    className="text-lg font-black text-slate-900 hover:text-red-600 transition-colors break-all"
                                >
                                    {config.phone}
                                </a>
                            )}
                            <p className="text-xs text-slate-500 mt-1.5">Hỗ trợ đặt hàng & CSKH trực tiếp</p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                            <a
                                href={`tel:${config.phone}`}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700"
                            >
                                <span>Gọi ngay</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                            <button
                                type="button"
                                onClick={() => handleCopy(config.phone, 'phone', 'số hotline')}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                title="Sao chép hotline"
                            >
                                {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                                <Mail className="w-5 h-5" />
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                Email hỗ trợ
                            </p>
                            {loading ? (
                                <div className="h-6 w-44 bg-slate-200 animate-pulse rounded" />
                            ) : (
                                <a
                                    href={`mailto:${config.email}`}
                                    className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors break-all"
                                >
                                    {config.email}
                                </a>
                            )}
                            <p className="text-xs text-slate-500 mt-1.5">Phản hồi trong vòng 24 giờ làm việc</p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                            <a
                                href={`mailto:${config.email}`}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                            >
                                <span>Gửi email</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                            <button
                                type="button"
                                onClick={() => handleCopy(config.email, 'email', 'email')}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                title="Sao chép email"
                            >
                                {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Địa chỉ */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                Địa chỉ cửa hàng
                            </p>
                            {loading ? (
                                <div className="h-10 w-full bg-slate-200 animate-pulse rounded" />
                            ) : (
                                <p className="text-sm font-bold text-slate-900 leading-relaxed">
                                    {config.address}
                                </p>
                            )}
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                            <a
                                href={mapSearchUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700"
                            >
                                <span>Xem Google Maps</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                                type="button"
                                onClick={() => handleCopy(config.address, 'address', 'địa chỉ')}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                title="Sao chép địa chỉ"
                            >
                                {copiedField === 'address' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Giờ hoạt động */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                                <Clock className="w-5 h-5" />
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                Thời gian phục vụ
                            </p>
                            <p className="text-lg font-black text-slate-900">08:00 - 22:00</p>
                            <p className="text-xs text-slate-500 mt-1.5">Tất cả các ngày trong tuần (kể cả Thứ 7 & CN)</p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100">
                            <a
                                href={`https://zalo.me/${zaloPhone}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0068FF] hover:underline"
                            >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Chat nhanh qua Zalo</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Map + Store Info & Support Policies */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Google Map Embed */}
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-black text-slate-900 uppercase tracking-wide">
                                    Vị trí cửa hàng
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">{config.address}</p>
                            </div>
                            <a
                                href={mapSearchUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-bold transition-colors"
                            >
                                <span>Chỉ đường</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>

                        <div className="flex-1 min-h-[340px] bg-slate-100">
                            <iframe
                                title={`Bản đồ ${config.siteName}`}
                                src={mapEmbedUrl}
                                className="w-full h-full min-h-[340px] border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    </div>

                    {/* Support Details & Channels */}
                    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-6">
                        <div className="space-y-5">
                            <div>
                                <span className="inline-block px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[11px] font-bold uppercase tracking-wider mb-2">
                                    Kênh kết nối chính thức
                                </span>
                                <h2 className="text-xl font-black text-slate-900">
                                    {config.siteName}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                    Bạn cũng có thể nhắn trực tiếp qua khung chat ở góc phải màn hình để được nhân viên hoặc trợ lý AI hỗ trợ chọn size và kiểm tra đơn hàng ngay lập tức.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                                    <Truck className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">Giao hàng toàn quốc</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Hỗ trợ thanh toán COD khi nhận hàng hoặc trực tuyến qua VNPAY.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                                    <RefreshCw className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">Đổi trả linh hoạt trong 7 ngày</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Hỗ trợ đổi size/mẫu với sản phẩm còn nguyên tem mác và hoá đơn.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                                    <ShieldCheck className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">Cam kết chính hãng</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Sản phẩm đúng mô tả, kiểm tra kỹ lưỡng trước khi đóng gói giao đi.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href="https://facebook.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#1877F2] text-slate-700 hover:text-white text-xs font-bold transition-colors"
                                >
                                    Facebook
                                </a>
                                <a
                                    href="https://instagram.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#E1306C] text-slate-700 hover:text-white text-xs font-bold transition-colors"
                                >
                                    Instagram
                                </a>
                                <a
                                    href="https://tiktok.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-neutral-900 text-slate-700 hover:text-white text-xs font-bold transition-colors"
                                >
                                    TikTok
                                </a>
                                <a
                                    href={`https://zalo.me/${zaloPhone}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#0068FF] text-slate-700 hover:text-white text-xs font-bold transition-colors"
                                >
                                    Zalo
                                </a>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Link
                                    to="/product-list"
                                    className="text-xs font-bold text-slate-600 hover:text-red-600 transition-colors"
                                >
                                    ← Tiếp tục mua sắm
                                </Link>
                                <Link
                                    to="/my-order"
                                    className="text-xs font-bold text-red-600 hover:underline"
                                >
                                    Tra cứu đơn hàng →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
