<template>
  <AuthCard
    title="Create your account"
    subtitle="Join Vistora to browse stays or list your properties."
  >
    <template #icon>
      <v-icon icon="mdi-account-plus-outline" color="white" size="22" />
    </template>

    <form @submit.prevent="handleRegister" class="auth-form">
      <AppInput
        v-model="form.name"
        label="Legal Full Name"
        type="text"
        placeholder="Johnathan Davis"
        required
      />

      <AppInput
        v-model="form.email"
        label="Email Address"
        type="email"
        placeholder="name@domain.com"
        required
      />

      <AppInput
        v-model="form.mobile"
        label="Mobile Number"
        prefix="+91"
        type="tel"
        placeholder="9876543210"
        :maxlength="10"
        required
      />

      <div class="role-section">
        <label class="role-label">Account Type</label>
        <div class="role-grid">
          <div
            :class="['role-card', { active: form.role === 'GUEST' }]"
            @click="form.role = 'GUEST'"
          >
            <div class="role-card-header">
              <span class="role-name">Guest</span>
              <v-icon
                :icon="form.role === 'GUEST' ? 'mdi-check-circle' : 'mdi-bag-personal-outline'"
                :color="form.role === 'GUEST' ? 'primary' : 'secondary'"
                size="18"
              />
            </div>
            <span class="role-desc">Explore & book stays</span>
          </div>

          <div
            :class="['role-card', { active: form.role === 'HOST' }]"
            @click="form.role = 'HOST'"
          >
            <div class="role-card-header">
              <span class="role-name">Host</span>
              <v-icon
                :icon="form.role === 'HOST' ? 'mdi-check-circle' : 'mdi-home-city-outline'"
                :color="form.role === 'HOST' ? 'primary' : 'secondary'"
                size="18"
              />
            </div>
            <span class="role-desc">List & manage stays</span>
          </div>
        </div>
      </div>

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="registerMutation.isPending.value"
        text="Complete Registration"
      />
    </form>

    <template #footer>
      <div class="footer-text">
        <span>Already have an account? </span>
        <router-link to="/login" class="link-bold">
          Log in
        </router-link>
      </div>
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useAuthMutations } from '../composables/useAuthMutations';
import AuthCard from '../components/common/AuthCard.vue';
import AppInput from '../components/common/AppInput.vue';
import AppButton from '../components/common/AppButton.vue';
import ErrorMessage from '../components/common/ErrorMessage.vue';
import { getApiErrorMessage } from '../utils/apiError';

const form = reactive({
  name: '',
  email: '',
  mobile: '',
  role: 'GUEST' as 'GUEST' | 'HOST',
});

const errorMsg = ref('');
const { registerMutation } = useAuthMutations();

async function handleRegister() {
  errorMsg.value = '';
  try {
    await registerMutation.mutateAsync({
      name: form?.name ?? '',
      email: form?.email ?? '',
      mobile: form?.mobile ?? '',
      role: form?.role ?? 'GUEST',
    });
  } catch (err: unknown) {
    errorMsg.value = getApiErrorMessage(err, 'Registration failed');
  }
}
</script>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
}

.role-section {
  width: 100%;
}

.role-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 0.5rem;
}

.role-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.role-card {
  padding: 0.95rem;
  border: 1.5px solid var(--theme-border);
  border-radius: var(--theme-radius-md);
  background-color: var(--theme-surface);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
}

.role-card:hover {
  border-color: var(--theme-border-focus);
  transform: translateY(-1px);
}

.role-card.active {
  border-color: var(--theme-primary);
  background-color: rgba(79, 70, 229, 0.04);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.role-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.role-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--theme-text-primary);
}

.role-card.active .role-name {
  color: var(--theme-primary);
}

.role-desc {
  font-size: 0.725rem;
  color: var(--theme-text-secondary);
}

.footer-text {
  font-size: 0.8125rem;
  color: var(--theme-text-secondary);
}

.link-bold {
  color: var(--theme-primary);
  font-weight: 700;
  text-decoration: underline;
}
</style>
