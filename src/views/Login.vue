<template>
  <div class="login-container">
    <div class="login-box">
      <div>
        <h2 class="title">HostBuddy Property Manager</h2>
        <p class="subtitle">
          Enter your Bearer token to access your properties
        </p>
      </div>
      <form class="form" @submit.prevent="handleLogin">
        <div>
          <label for="token" class="sr-only">Bearer Token</label>
          <textarea
            id="token"
            v-model="token"
            rows="6"
            class="form-input"
            placeholder="Enter your Bearer token here..."
            required
          />
        </div>

        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading || !token.trim()"
            class="btn-primary"
          >
            <span v-if="loading">Verifying...</span>
            <span v-else>Sign in</span>
          </button>
        </div>

        <div class="token-example">
          <p><strong>Example token format:</strong></p>
          <code class="code-block">
            eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
          </code>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { apiService } from "../services/api";

const router = useRouter();
const token = ref("");
const loading = ref(false);
const error = ref("");

const handleLogin = async () => {
  if (!token.value.trim()) return;

  loading.value = true;
  error.value = "";

  try {
    // Save the token
    apiService.login(token.value.trim());

    // Test the token by making a request
    await apiService.getUserData();

    // If successful, redirect to properties
    router.push("/properties");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Login failed";
    apiService.logout(); // Remove invalid token
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb;
}
.login-box {
  max-width: 28rem;
  width: 100%;
  padding: 2rem;
}
.title {
  margin-top: 1.5rem;
  text-align: center;
  font-size: 1.875rem;
  font-weight: 800;
  color: #111827;
}
.subtitle {
  margin-top: 0.5rem;
  text-align: center;
  font-size: 0.875rem;
  color: #4b5563;
}
.form {
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.form-input {
  appearance: none;
  border-radius: 0.375rem;
  position: relative;
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  placeholder-color: #6b7280;
  color: #111827;
  font-size: 0.875rem;
}
.form-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 1px #4f46e5;
}
.error-message {
  color: #dc2626;
  font-size: 0.875rem;
  text-align: center;
}
.btn-primary {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 0.5rem 1rem;
  border: 1px solid transparent;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 0.375rem;
  color: white;
  background-color: #4f46e5;
}
.btn-primary:hover {
  background-color: #4338ca;
}
.btn-primary:focus {
  outline: none;
  box-shadow: 0 0 0 2px offset 2px #4f46e5;
}
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.token-example {
  font-size: 0.75rem;
  color: #6b7280;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.code-block {
  background-color: #f3f4f6;
  padding: 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  word-break: break-all;
  display: block;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>
