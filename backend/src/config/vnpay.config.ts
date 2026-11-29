import { VNPay, HashAlgorithm, ignoreLogger } from "vnpay";

export const vnpayConfig = {
    vnp_TmnCode: process.env.VNPAY_TMN_CODE as string,
    vnp_HashSecret: process.env.VNPAY_HASH_SECRET as string,
    vnp_Url: process.env.VNPAY_URL as string,
    vnp_ReturnUrl: process.env.VNPAY_RETURN_URL as string,
    vnp_IpnUrl: process.env.VNPAY_IPN_URL as string,
};

export const vnpay = new VNPay({
    tmnCode: vnpayConfig.vnp_TmnCode,
    secureSecret: vnpayConfig.vnp_HashSecret,
    vnpayHost: "https://sandbox.vnpayment.vn",
    testMode: true,
    hashAlgorithm: HashAlgorithm.SHA512,
    loggerFn: ignoreLogger,
});