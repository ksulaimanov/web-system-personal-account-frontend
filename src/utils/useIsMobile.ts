import { ref, onMounted, onUnmounted } from 'vue';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
    const isMobile = ref(window.innerWidth < MOBILE_BREAKPOINT);

    const update = () => {
        isMobile.value = window.innerWidth < MOBILE_BREAKPOINT;
    };

    onMounted(() => {
        window.addEventListener('resize', update);
    });

    onUnmounted(() => {
        window.removeEventListener('resize', update);
    });

    return isMobile;
}