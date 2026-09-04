import { onMounted, onUnmounted, ref } from 'vue';
import { useAuthStore } from '../stores/auth.store';

export function useTabLock() {
  const authStore = useAuthStore();
  const wasHidden = ref(false);

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      wasHidden.value = true;
    } else if (document.visibilityState === 'visible' && wasHidden.value) {
      authStore.lockTab();
      wasHidden.value = false;
    }
  };

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  });

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  });
}
