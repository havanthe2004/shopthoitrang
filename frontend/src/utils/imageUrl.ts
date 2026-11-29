export const getImageUrl = (imagePath: string) => {
    const BE_URL = import.meta.env.VITE_API_KEY
    if (!imagePath) return 'https://via.placeholder.com/1920x600';

    return imagePath.startsWith('http') ? imagePath : `${BE_URL}/${imagePath}`;
};