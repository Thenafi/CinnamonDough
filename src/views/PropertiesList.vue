<template>
  <div class="page-container">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <h1 class="page-title">Properties</h1>
        <button @click="handleLogout" class="btn-logout">Logout</button>
      </div>
    </header>

    <main class="main-content">
      <!-- Loading state -->
      <div v-if="loading" class="loading-spinner">
        <div class="spinner"></div>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="error-box">
        <div class="error-content">
          <h3 class="error-title">Error</h3>
          <div class="error-message">{{ error }}</div>
          <div class="error-actions">
            <button @click="fetchData" class="btn-retry">Retry</button>
          </div>
        </div>
      </div>

      <!-- Main content -->
      <div v-else class="content-wrapper">
        <!-- Search and actions -->
        <div class="actions-bar">
          <div class="search-bar">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search properties by name or keyword..."
              class="search-input"
            />
          </div>
          <div class="action-buttons">
            <button
              @click="openAllInHostBuddy"
              :disabled="filteredProperties.length === 0"
              class="btn-action"
            >
              Open All in HostBuddy ({{ filteredProperties.length }})
            </button>
            <button
              @click="openAllInApp"
              :disabled="filteredProperties.length === 0"
              class="btn-action"
            >
              Open All in App ({{ filteredProperties.length }})
            </button>
          </div>
        </div>

        <!-- Properties grid -->
        <div class="properties-grid">
          <div
            v-for="property in filteredProperties"
            :key="property.id"
            class="property-card"
          >
            <div class="property-card-content">
              <div class="property-card-header">
                <h3 class="property-name">{{ property.name }}</h3>
                <span
                  :class="getStatusClass(property.data.toggle_status)"
                  class="status-badge"
                >
                  {{ property.data.toggle_status }}
                </span>
              </div>

              <div class="property-details">
                <p>
                  <span class="detail-label">Status:</span>
                  {{ property.data.status_statement }}
                </p>
                <p v-if="property.data.setup_status">
                  <span class="detail-label">Setup:</span>
                  {{ property.data.setup_status }}
                </p>
                <p v-if="property.data.is_locked" class="locked-status">
                  <span class="font-medium">🔒 Locked</span>
                </p>
              </div>

              <div class="property-actions">
                <button
                  @click="openInHostBuddy(property.name)"
                  class="btn-property-action"
                >
                  Open in HostBuddy
                </button>
                <button
                  @click="openInApp(property.id)"
                  class="btn-property-action"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <div
          v-if="filteredProperties.length === 0 && properties.length > 0"
          class="empty-state"
        >
          <h3>No properties found</h3>
          <p>Try adjusting your search query.</p>
        </div>

        <div v-else-if="properties.length === 0" class="empty-state">
          <h3>No properties</h3>
          <p>You don't have any properties yet.</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { apiService } from "../services/api";
import type { Property, User } from "../types";

const router = useRouter();
const loading = ref(true);
const error = ref("");
const searchQuery = ref("");
const properties = ref<Property[]>([]);
const user = ref<User | null>(null);

const filteredProperties = computed(() => {
  if (!searchQuery.value.trim()) {
    return properties.value;
  }

  const query = searchQuery.value.toLowerCase();
  return properties.value.filter(
    (property) =>
      property.name.toLowerCase().includes(query) ||
      property.data.status_statement.toLowerCase().includes(query) ||
      property.data.toggle_status.toLowerCase().includes(query) ||
      (property.data.setup_status?.toLowerCase() || "").includes(query)
  );
});

const getStatusClass = (status: string) => {
  switch (status) {
    case "ON":
      return "status-on";
    case "FORCED_OFF":
      return "status-off";
    default:
      return "status-default";
  }
};

const fetchData = async () => {
  loading.value = true;
  error.value = "";

  try {
    const response = await apiService.getUserData();
    user.value = response.user;

    // Convert property data to array format
    properties.value = user.value.properties.map((propertyId) => ({
      id: propertyId,
      name: propertyId,
      data: user.value!.property_data[propertyId],
    }));
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to fetch data";
    if (err instanceof Error && err.message.includes("Authentication failed")) {
      router.push("/login");
    }
  } finally {
    loading.value = false;
  }
};

const handleLogout = () => {
  apiService.logout();
  router.push("/login");
};

const openInHostBuddy = (propertyName: string) => {
  const url = `https://www.hostbuddy.ai/edit-property/${encodeURIComponent(
    propertyName
  )}`;
  window.open(url, "_blank");
};

const openInApp = (propertyId: string) => {
  const url = router.resolve(`/property/${encodeURIComponent(propertyId)}`).href;
  window.open(url, "_blank");
};

const openAllInHostBuddy = () => {
  filteredProperties.value.forEach((property) => {
    openInHostBuddy(property.name);
  });
};

const openAllInApp = () => {
  filteredProperties.value.forEach((property) => {
    const url = router.resolve(
      `/property/${encodeURIComponent(property.id)}`
    ).href;
    window.open(url, "_blank");
  });
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: #f9fafb;
}
.header {
  background-color: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}
.header-content {
  max-width: 80rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
}
.btn-logout {
  background-color: #dc2626;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
}
.btn-logout:hover {
  background-color: #b91c1c;
}
.main-content {
  max-width: 80rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}
.loading-spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem 0;
}
.spinner {
  animation: spin 1s linear infinite;
  border-radius: 50%;
  height: 3rem;
  width: 3rem;
  border-bottom: 2px solid #4f46e5;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.error-box {
  background-color: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}
.error-content {
  margin-left: 0.75rem;
}
.error-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #991b1b;
}
.error-message {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #b91c1c;
}
.error-actions {
  margin-top: 1rem;
}
.btn-retry {
  background-color: #dc2626;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
}
.btn-retry:hover {
  background-color: #b91c1c;
}
.content-wrapper {
  padding: 0 1rem;
}
.actions-bar {
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
@media (min-width: 640px) {
  .actions-bar {
    flex-direction: row;
    align-items: center;
  }
}
.search-bar {
  flex: 1;
}
.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
.search-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 1px #4f46e5;
}
.action-buttons {
  display: flex;
  gap: 0.5rem;
}
.btn-action {
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
}
.btn-action:disabled {
  background-color: #9ca3af;
}
.btn-action:nth-child(1) {
  background-color: #2563eb;
}
.btn-action:nth-child(1):hover {
  background-color: #1d4ed8;
}
.btn-action:nth-child(2) {
  background-color: #16a34a;
}
.btn-action:nth-child(2):hover {
  background-color: #15803d;
}
.properties-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}
@media (min-width: 768px) {
  .properties-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 1024px) {
  .properties-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.property-card {
  background-color: white;
  overflow: hidden;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  border-radius: 0.5rem;
  transition: box-shadow 0.2s;
}
.property-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.property-card-content {
  padding: 1.5rem;
}
.property-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}
.property-name {
  font-size: 1.125rem;
  font-weight: 500;
  color: #111827;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}
.status-on {
  background-color: #dcfce7;
  color: #166534;
}
.status-off {
  background-color: #fee2e2;
  color: #991b1b;
}
.status-default {
  background-color: #f3f4f6;
  color: #374151;
}
.property-details {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #4b5563;
}
.detail-label {
  font-weight: 500;
}
.locked-status {
  color: #dc2626;
}
.property-actions {
  display: flex;
  gap: 0.5rem;
}
.btn-property-action {
  flex: 1;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
}
.btn-property-action:nth-child(1) {
  background-color: #2563eb;
}
.btn-property-action:nth-child(1):hover {
  background-color: #1d4ed8;
}
.btn-property-action:nth-child(2) {
  background-color: #16a34a;
}
.btn-property-action:nth-child(2):hover {
  background-color: #15803d;
}
.empty-state {
  text-align: center;
  padding: 3rem 0;
}
.empty-state h3 {
  font-size: 1.125rem;
  font-weight: 500;
  color: #111827;
  margin-bottom: 0.5rem;
}
.empty-state p {
  color: #4b5563;
}
</style>
