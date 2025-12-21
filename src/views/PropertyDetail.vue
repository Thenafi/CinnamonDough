<template>
  <div class="page-container">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <div class="header-left">
          <button @click="$router.back()" class="btn-back">
            ← Back to Properties
          </button>
          <h1 class="page-title">Property Details</h1>
        </div>
        <div class="header-right">
          <button @click="openInHostBuddy" class="btn-action">
            Open in HostBuddy
          </button>
          <button @click="handleLogout" class="btn-logout">Logout</button>
        </div>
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

      <!-- Property not found -->
      <div v-else-if="!property" class="empty-state">
        <h3>Property not found</h3>
        <p>The requested property could not be found.</p>
      </div>

      <!-- Main content -->
        <!-- Main content -->
      <div v-else class="content-wrapper">
        <!-- Search Bar -->
        <div class="card">
            <div class="search-container">
                <input 
                    type="text" 
                    v-model="searchQuery" 
                    placeholder="Search amenities, rules, instructions..." 
                    class="search-input"
                />
            </div>
        </div>

        <!-- Property Header -->
        <div class="card">
          <div class="card-content">
            <div class="property-header">
              <div>
                <h2 class="property-name">{{ property.name }}</h2>
                <p class="property-id">Property ID: {{ property.id }}</p>
              </div>
              <span
                :class="getStatusClass(property.data.toggle_status)"
                class="status-badge"
              >
                {{ property.data.toggle_status }}
              </span>
            </div>

            <!-- Property Details Grid -->
            <div class="details-grid">
              <!-- Basic Information -->
              <div class="info-section" v-if="matchesBasicInfo">
                <h3 class="section-title">Basic Information</h3>
                <div class="info-list">
                  <div class="info-item">
                    <span class="info-label">Status:</span>
                    <span>{{ property.data.toggle_status }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Status Statement:</span>
                    <span class="text-right">{{
                      property.data.status_statement
                    }}</span>
                  </div>
                  <div v-if="property.data.setup_status" class="info-item">
                    <span class="info-label">Setup Status:</span>
                    <span>{{
                      formatSetupStatus(property.data.setup_status)
                    }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Locked:</span>
                    <span>{{ property.data.is_locked ? "Yes" : "No" }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Chatbot Key:</span>
                    <span class="font-mono">{{
                      property.data.chatbot_key
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Owner Information -->
              <div class="info-section" v-if="user && matchesOwnerInfo">
                <h3 class="section-title">Owner Information</h3>
                <div class="info-list">
                  <div class="info-item">
                    <span class="info-label">Name:</span>
                    <span>{{ user.first_name }} {{ user.last_name }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span>{{ user.email }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Region:</span>
                    <span
                      >{{ user.user_region.City }},
                      {{ user.user_region.Country }}</span
                    >
                  </div>
                  <div class="info-item">
                    <span class="info-label">Timezone:</span>
                    <span>{{ user.user_region.time_zone_name }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="actions">
              <button @click="openInHostBuddy" class="btn-primary">
                Open in HostBuddy
              </button>
              <button @click="copyPropertyId" class="btn-secondary">
                Copy Property ID
              </button>
              <button @click="copyChatbotKey" class="btn-secondary">
                Copy Chatbot Key
              </button>
            </div>
          </div>
        </div>

        <!-- Questionnaire Section -->
        <div v-if="questionnaire" class="card">
          <div class="card-content">
            <h3 class="section-title">Property Questionnaire</h3>

             <!-- Full Questionnaire Content -->
            <div class="section-content">
               <div v-for="(sectionData, sectionName) in filteredQuestionnaire" :key="sectionName" class="questionnaire-group">
                   <h2 class="group-title">{{ sectionName }}</h2>
                   
                   <div
                    v-for="(subsection, subsectionName) in sectionData"
                    :key="subsectionName"
                    class="subsection-wrapper"
                  >
                    <h4 class="subsection-title">{{ subsectionName }}</h4>
                    <div class="subsection-items">
                      <div
                        v-for="(item, index) in subsection"
                        :key="index"
                        class="item-card"
                      >
                        <div v-if="item.question_text" class="item-row">
                          <span class="item-label">Question: </span>
                          <span>{{ item.question_text }}</span>
                        </div>
                        <div
                          v-if="
                            item.response_text && !Array.isArray(item.response_text)
                          "
                          class="item-row"
                        >
                          <span class="item-label">Response: </span>
                          <div class="response-text">
                            {{ item.response_text }}
                          </div>
                        </div>
                        <div
                          v-if="
                            item.response_text &&
                            Array.isArray(item.response_text) &&
                            item.response_text.length > 0
                          "
                          class="item-row"
                        >
                          <span class="item-label">Responses: </span>
                          <ul class="response-list">
                            <li
                              v-for="response in item.response_text"
                              :key="response"
                            >
                              {{ response }}
                            </li>
                          </ul>
                        </div>
                        <div
                          v-if="item.options && item.options.length > 0"
                          class="item-row"
                        >
                          <span class="item-label">Options: </span>
                          <div class="options-list">
                            <span
                              v-for="option in item.options"
                              :key="option"
                              class="option-badge"
                            >
                              {{ option }}
                            </span>
                          </div>
                        </div>
                        <div class="item-type">
                          Type: {{ item.question_type || "N/A" }}
                        </div>
                      </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        <!-- Questionnaire Loading State -->
        <div v-else-if="questionnaireLoading" class="card">
          <div class="card-content loading-state">
            <div class="spinner"></div>
            <span>Loading questionnaire...</span>
          </div>
        </div>

        <!-- Questionnaire Error State -->
        <div v-else-if="questionnaireError" class="card">
          <div class="card-content">
            <div class="error-box-yellow">
              <div class="error-content">
                <h3 class="error-title-yellow">Questionnaire Error</h3>
                <div class="error-message-yellow">
                  {{ questionnaireError }}
                </div>
                <div class="error-actions">
                  <button @click="fetchQuestionnaire" class="btn-retry-yellow">
                    Retry Loading Questionnaire
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { apiService } from "../services/api";
import type { Property, User, QuestionnaireData } from "../types";

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const error = ref("");
const property = ref<Property | null>(null);
const user = ref<User | null>(null);
const questionnaire = ref<QuestionnaireData | null>(null);
const questionnaireLoading = ref(false);
const questionnaireError = ref("");
const searchQuery = ref("");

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

const formatSetupStatus = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Search Logic
const matchesText = (text: string | null | undefined, query: string) => {
  if (!text) return false;
  return text.toLowerCase().includes(query.toLowerCase());
};

const matchesBasicInfo = computed(() => {
  if (!searchQuery.value) return true;
  if (!property.value) return false;

  const query = searchQuery.value;
  const p = property.value;
  
  return (
    matchesText(p.name, query) ||
    matchesText(p.id, query) ||
    matchesText(p.data.toggle_status, query) ||
    matchesText(p.data.status_statement, query) ||
    matchesText(formatSetupStatus(p.data.setup_status || ''), query) ||
    matchesText(p.data.chatbot_key, query)
  );
});

const matchesOwnerInfo = computed(() => {
  if (!searchQuery.value) return true;
  if (!user.value) return false;

  const query = searchQuery.value;
  const u = user.value;

  return (
    matchesText(u.first_name, query) ||
    matchesText(u.last_name, query) ||
    matchesText(u.email, query) ||
    matchesText(u.user_region?.City, query) ||
    matchesText(u.user_region?.Country, query) ||
    matchesText(u.user_region?.time_zone_name, query)
  );
});

const filteredQuestionnaire = computed(() => {
  if (!questionnaire.value) return null;
  if (!searchQuery.value) return questionnaire.value.questionnaire;

  const query = searchQuery.value;
  const result: any = {};

  for (const [sectionName, section] of Object.entries(questionnaire.value.questionnaire)) {
    const filteredSection: any = {};
    let hasSectionMatch = false;

    // Check if section name matches
    if (matchesText(sectionName, query)) {
       result[sectionName] = section;
       continue;
    }

    for (const [subSectionName, subSection] of Object.entries(section)) {
      const filteredSubSection: any[] = [];
      let hasSubSectionMatch = false;
      
      // Check if subsection name matches
      if (matchesText(subSectionName, query)) {
          filteredSection[subSectionName] = subSection;
          hasSectionMatch = true;
          continue;
      }

      // Check items
      if (Array.isArray(subSection)) {
        for (const item of subSection) {
            let itemMatches = false;
            
            // Question Text
            if ('question_text' in item && matchesText((item as any).question_text, query)) {
                itemMatches = true;
            }

            // Response Text
            const rText = (item as any).response_text;
            if (Array.isArray(rText)) {
                 if (rText.some((r: string) => matchesText(r, query))) itemMatches = true;
            } else if (typeof rText === 'string') {
                 if (matchesText(rText, query)) itemMatches = true;
            }

            // Options
            const opts = (item as any).options;
            if (opts && Array.isArray(opts)) {
                if (opts.some((o: string) => matchesText(o, query))) itemMatches = true;
            }

            if (itemMatches) {
                filteredSubSection.push(item);
                hasSubSectionMatch = true;
                hasSectionMatch = true;
            }
        }
      }

      if (hasSubSectionMatch) {
          filteredSection[subSectionName] = filteredSubSection;
      }
    }

    if (hasSectionMatch) {
        result[sectionName] = filteredSection;
    }
  }

  return result;
});


const fetchData = async () => {
  loading.value = true;
  error.value = "";

  try {
    const response = await apiService.getUserData();
    user.value = response.user;

    const propertyId = route.params.id as string;
    const decodedPropertyId = decodeURIComponent(propertyId);

    if (
      user.value.properties.includes(decodedPropertyId) &&
      user.value.property_data[decodedPropertyId]
    ) {
      property.value = {
        id: decodedPropertyId,
        name: decodedPropertyId,
        data: user.value.property_data[decodedPropertyId],
      };

      // Fetch questionnaire data
      await fetchQuestionnaire();
    } else {
      property.value = null;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to fetch data";
    if (err instanceof Error && err.message.includes("Authentication failed")) {
      router.push("/login");
    }
  } finally {
    loading.value = false;
  }
};

const fetchQuestionnaire = async () => {
  if (!property.value) return;

  questionnaireLoading.value = true;
  questionnaireError.value = "";

  try {
    const response = await apiService.getPropertyQuestionnaire(
      property.value.id
    );
    questionnaire.value = response.questionnaire;
  } catch (err) {
    questionnaireError.value =
      err instanceof Error ? err.message : "Failed to fetch questionnaire";
  } finally {
    questionnaireLoading.value = false;
  }
};

const handleLogout = () => {
  apiService.logout();
  router.push("/login");
};

const openInHostBuddy = () => {
  if (property.value) {
    const url = `https://www.hostbuddy.ai/edit-property/${encodeURIComponent(
      property.value.name
    )}`;
    window.open(url, "_blank");
  }
};

const copyPropertyId = async () => {
  if (property.value) {
    try {
      await navigator.clipboard.writeText(property.value.id);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = property.value.id;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
  }
};

const copyChatbotKey = async () => {
  if (property.value) {
    try {
      await navigator.clipboard.writeText(property.value.data.chatbot_key);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = property.value.data.chatbot_key;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
  }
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
.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.btn-back {
  color: #4f46e5;
  font-weight: 500;
}
.btn-back:hover {
  color: #3730a3;
}
.page-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
}
.search-container {
  padding: 1rem;
}
.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  transition: border-color 0.15s ease-in-out;
}
.search-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}
.questionnaire-group {
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 3px solid #f3f4f6;
}
.questionnaire-group:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
}
.group-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #111827;
    margin-bottom: 1.5rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #e5e7eb;
}
.subsection-wrapper {
    margin-bottom: 2rem;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.btn-action {
  background-color: #2563eb;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
}
.btn-action:hover {
  background-color: #1d4ed8;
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
.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.card {
  background-color: white;
  overflow: hidden;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  border-radius: 0.5rem;
}
.card-content {
  padding: 2rem;
}
.property-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}
.property-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}
.property-id {
  color: #6b7280;
  margin-top: 0.25rem;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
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
.details-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}
@media (min-width: 768px) {
  .details-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
.info-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1rem;
}
.info-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}
.info-label {
  font-weight: 500;
  color: #4b5563;
}
.font-mono {
  font-family: monospace;
}
.text-right {
  text-align: right;
}
.actions {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
.btn-primary {
  background-color: #2563eb;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  font-weight: 500;
}
.btn-primary:hover {
  background-color: #1d4ed8;
}
.btn-secondary {
  background-color: #4b5563;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  font-weight: 500;
}
.btn-secondary:hover {
  background-color: #374151;
}
.questionnaire-nav {
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.questionnaire-nav nav {
  display: flex;
  gap: 2rem;
}
.nav-button {
  white-space: nowrap;
  padding: 0.5rem 0.25rem;
  border-bottom: 2px solid transparent;
  font-weight: 500;
  font-size: 0.875rem;
  color: #6b7280;
}
.nav-button:hover {
  color: #374151;
  border-color: #d1d5db;
}
.nav-button.active-section {
  border-color: #4f46e5;
  color: #4f46e5;
}
.section-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.subsection-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}
.subsection-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.item-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
}
.item-row {
  margin-bottom: 0.75rem;
}
.item-label {
  font-weight: 500;
  color: #374151;
}
.response-text {
  margin-top: 0.25rem;
  white-space: pre-wrap;
}
.response-list {
  margin-top: 0.25rem;
  list-style: disc;
  list-style-position: inside;
}
.options-list {
  margin-top: 0.25rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.option-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  background-color: #e0e7ff;
  color: #3730a3;
}
.item-type {
  font-size: 0.75rem;
  color: #6b7280;
}
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}
.loading-state span {
  margin-left: 0.75rem;
  color: #4b5563;
}
.error-box-yellow {
  background-color: #fefce8;
  border: 1px solid #fef08a;
  border-radius: 0.375rem;
  padding: 1rem;
}
.error-title-yellow {
  font-size: 0.875rem;
  font-weight: 500;
  color: #a16207;
}
.error-message-yellow {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #854d0e;
}
.btn-retry-yellow {
  background-color: #ca8a04;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
}
.btn-retry-yellow:hover {
  background-color: #a16207;
}
</style>
