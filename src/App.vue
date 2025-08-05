<script setup>
import { ref, computed, watch } from 'vue'
import FileUploader from './components/FileUploader.vue'
import SocialMediaPreviews from './components/SocialMediaPreviews.vue'

const imageUrl = ref('')
const uploaderRef = ref()
const isLoading = ref(false)
const previewKey = ref(0) 
const localUploadedImages = ref([]) // État local pour les images uploadées
const isDarkMode = ref(false) 

// Utiliser une computed property pour vérifier si des images sont uploadées
const hasUploadedImages = computed(() => {
  return localUploadedImages.value.length > 0
})

// Fonction pour basculer le thème
function toggleTheme() {
  isDarkMode.value = !isDarkMode.value
  document.documentElement.setAttribute('data-theme', isDarkMode.value ? 'dark' : 'light')
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light')
}


function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  
  if (savedTheme) {
    isDarkMode.value = savedTheme === 'dark'
  } else {
    isDarkMode.value = prefersDark
  }
  
  document.documentElement.setAttribute('data-theme', isDarkMode.value ? 'dark' : 'light')
}


initTheme()


watch(() => uploaderRef.value?.uploadedImages, (newImages) => {
  localUploadedImages.value = newImages || []
  if (newImages && newImages.length > 0) {
    // Mettre à jour automatiquement l'image principale quand une nouvelle image est uploadée
    updateMainImage()
  } else {
    // Supprimer les aperçus quand toutes les images sont supprimées
    imageUrl.value = ''
    previewKey.value++
  }
}, { deep: true, immediate: true })

watch(localUploadedImages, (newImages) => {
  
}, { deep: true })

async function updateMainImage() {
  try {
    isLoading.value = true
    
    if (uploaderRef.value && uploaderRef.value.uploadedImages) {
      const images = uploaderRef.value.uploadedImages
      if (images.length > 0) {
        imageUrl.value = images[0]
      }
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'image:', error)
  } finally {
    isLoading.value = false
  }
}

function handleGeneratePreviews() {
  if (hasUploadedImages.value) {
    updateMainImage().then(() => {
      
      previewKey.value++
    })
  }
}
</script>

<template>
  <div id="app">

    <header class="header">
      <div class="header-container">
        <div class="logo">
          <img src="/logo.png" alt="ImageCropper Logo" class="logo-image" />
        </div>
        <nav class="header-nav">
          <a href="#" class="nav-item active">Dashboard</a>
        </nav>
        <div class="theme-toggle">
          <button @click="toggleTheme" class="theme-btn">
            <span v-if="isDarkMode" class="theme-icon">☀️</span>
            <span v-else class="theme-icon">🌙</span>
          </button>
        </div>
      </div>
    </header>

  
    <div class="main-layout">
      
      <aside class="sidebar">
        <div class="sidebar-section">
          <h3> Upload</h3>
          <FileUploader ref="uploaderRef" />
        </div>
        
        <div class="sidebar-section">
          <h3> Actions</h3>
          <div class="action-buttons">
            <button 
              @click="handleGeneratePreviews" 
              class="btn-generate"
              :disabled="!hasUploadedImages"
            >
             
              <span class="btn-text">Generate Previews</span>
            </button>
          </div>
          
          <div v-if="!hasUploadedImages" class="info-card">
            <div class="info-icon">💡</div>
            <p>Upload images to start generating social media previews</p>
          </div>
          
          <div v-if="uploaderRef?.uploadError" class="error-card">
           
            <p>{{ uploaderRef.uploadError }}</p>
          </div>
        </div>
      </aside>

     
      <main class="content-area">
        <div class="content-header">
          <h2>Social Media Previews</h2>
        </div>

        <div class="content-body">
          <SocialMediaPreviews 
            v-if="imageUrl" 
            :key="previewKey"
            :imageUrl="imageUrl" 
          />
          
          <div v-else class="empty-state">
            <div class="empty-icon">🎨</div>
            <h3>No Previews Generated</h3>
            <p>Upload images and click "Generate Previews" to see your social media previews</p>
            <div class="empty-actions">
              <button class="btn-primary">Upload Images</button>
            </div>
          </div>
        </div>
      </main>
    </div>

   
    <footer class="footer-modern">
      <div class="footer-content">
        <p>&copy; 2025 ImageCropper Pro. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>
