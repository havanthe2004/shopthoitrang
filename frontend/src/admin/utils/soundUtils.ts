export const playNotificationSound = () => {
    try {
        const audio = new Audio('/notification/notification.mp3');
        audio.volume = 0.5; 
        audio.play().catch(() => {
        });
    } catch (e) {
        console.error(e);
    }
};
