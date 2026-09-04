import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';

import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import SetMpinView from '../views/SetMpinView.vue';
import EnterMpinView from '../views/EnterMpinView.vue';
import DashboardView from '../views/DashboardView.vue';
import HostView from '../views/HostView.vue';
import AdminView from '../views/AdminView.vue';

function getRoleHomeRoute(role?: string): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'HOST') return '/host';
  return '/dashboard';
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: () => {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated) return '/login';
        return getRoleHomeRoute(authStore.user?.role);
      },
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
      meta: { guestOnly: true },
    },
    {
      path: '/set-mpin',
      name: 'SetMpin',
      component: SetMpinView,
    },
    {
      path: '/enter-mpin',
      name: 'EnterMpin',
      component: EnterMpinView,
    },
    // Guest Portal
    {
      path: '/dashboard',
      name: 'GuestDashboard',
      component: DashboardView,
      meta: { requiresAuth: true, allowedRoles: ['GUEST'] },
    },
    // Host Portal
    {
      path: '/host',
      name: 'HostDashboard',
      component: HostView,
      meta: { requiresAuth: true, allowedRoles: ['HOST'] },
    },
    // Admin Portal
    {
      path: '/admin',
      name: 'AdminDashboard',
      component: AdminView,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN'] },
    },
  ],
});

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();
  const userRole = authStore.user?.role;

  // 1. Unauthenticated users trying to access protected routes
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login');
  }

  // 2. Already authenticated users trying to visit /login or /register
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return next(getRoleHomeRoute(userRole));
  }

  // 3. RBAC Route Guard: Check if role has access to the target route
  if (to.meta.allowedRoles && Array.isArray(to.meta.allowedRoles)) {
    if (!userRole || !to.meta.allowedRoles.includes(userRole)) {
      // Unauthorized: Redirect to their own role's home route
      return next(getRoleHomeRoute(userRole));
    }
  }

  next();
});

export default router;
