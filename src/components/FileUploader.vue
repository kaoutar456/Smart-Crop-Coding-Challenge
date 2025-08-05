<script setup>
import { ref } from 'vue'

const uploadedImages = ref([])
const uploadError = ref('')
const isUploading = ref(false)
const uploadProgress = ref(0)

// Configuration Uploadcare
const UPLOADCARE_PUBLIC_KEY = '9e95283888384dc0eae1'
const UPLOADCARE_UPLOAD_URL = 'https://upload.uploadcare.com/base/'

async function uploadToUploadcare(file) {
  const formData = new FormData()
  formData.append('UPLOADCARE_PUB_KEY', UPLOADCARE_PUBLIC_KEY)
  formData.append('file', file)
  
  try {
    const response = await fetch(UPLOADCARE_UPLOAD_URL, {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`)
    }
    
    const result = await response.json()
    return result.file
  } catch (error) {
    console.error('Erreur upload Uploadcare:', error)
    throw error
  }
}

async function handleFileSelect(event) {
  const files = event.target.files
  
  if (!files || files.length === 0) return
  
  isUploading.value = true
  uploadError.value = ''
  uploadProgress.value = 0
  
  const uploadedUrls = []
  
  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
    
      if (!file.type.startsWith('image/')) {
        uploadError.value = 'Veuillez sélectionner uniquement des images'
        continue
      }
      
   
      uploadProgress.value = ((i + 1) / files.length) * 100
      
      // Upload vers Uploadcare
      const fileId = await uploadToUploadcare(file)
      const imageUrl = `https://ucarecdn.com/${fileId}/`
      uploadedUrls.push(imageUrl)
    }
    
    if (uploadedUrls.length > 0) {
      uploadedImages.value = uploadedUrls
      console.log('Images uploadées vers Uploadcare:', uploadedImages.value.length)
    }
  } catch (error) {
    uploadError.value = 'Erreur lors de l\'upload: ' + error.message
    console.error('Erreur upload:', error)
  } finally {
    isUploading.value = false
    uploadProgress.value = 0
  }
}

function clearImages() {
  uploadedImages.value = []
  uploadError.value = ''
}

function clearImage(index) {
  uploadedImages.value.splice(index, 1)
  uploadError.value = ''
}

defineExpose({ 
  uploadedImages: uploadedImages,
  uploadError: uploadError,
  isUploading: isUploading
})
</script>

<template>
  <div>
    <div v-if="uploadError" class="error-message">
      {{ uploadError }}
    </div>
    
    <div class="upload-area">
      <input
        type="file"
        @change="handleFileSelect"
        multiple
        accept="image/*"
        id="file-input"
        class="file-input"
        :disabled="isUploading"
      />
      <label for="file-input" class="upload-label" :class="{ 'uploading': isUploading }">
        <div v-if="isUploading" class="uploading">
          <div class="upload-progress">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
            </div>
            <span>Téléchargement en cours... {{ Math.round(uploadProgress) }}%</span>
          </div>
        </div>
        <div v-else class="upload-text">
          <span class="upload-icon">📁</span>
          <span>Choisir des images</span>
          <small>Les images seront uploadées vers Uploadcare</small>
        </div>
      </label>
    </div>
    
    <div v-if="uploadedImages.length > 0" class="gallery">
      <div class="gallery-grid">
        <div v-for="(url, index) in uploadedImages" :key="index" class="image-item">
          <img :src="url" :alt="`Image ${index + 1}`" />
          <button @click="clearImage(index)" class="clear-btn" title="Effacer l'image">
            ✕
          </button>
        </div>
      </div>
    </div>
   
    <canvas ref="canvas" style="display: none;"></canvas>
  </div>
</template>
