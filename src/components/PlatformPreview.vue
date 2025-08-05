<script setup>
import { computed, ref, onMounted, watch } from 'vue'

const props = defineProps({
  platform: Object,
  imageUrl: String
})

const imageError = ref(false)
const isLoading = ref(true)
const canvas = ref(null)
const croppedUrl = ref('')

const platformDimensions = computed(() => {
  return {
    width: props.platform.width,
    height: props.platform.height
  }
})

function handleImageLoad() {
  isLoading.value = false
  imageError.value = false
}

function handleImageError() {
  isLoading.value = false
  imageError.value = true
}

async function cropImage() {
  if (!props.imageUrl || !canvas.value) return
  
  try {
    isLoading.value = true
    imageError.value = false
    
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      try {
        const ctx = canvas.value.getContext('2d')
        const { width, height } = platformDimensions.value
        
       
        canvas.value.width = width
        canvas.value.height = height
        
     
     
        const imgAspect = img.width / img.height
        const canvasAspect = width / height
        
        let drawWidth, drawHeight, offsetX, offsetY
        
        if (imgAspect > canvasAspect) {
       
          drawHeight = height
          drawWidth = height * imgAspect
          offsetX = (width - drawWidth) / 2
          offsetY = 0
        } else {
         
          drawWidth = width
          drawHeight = width / imgAspect
          offsetX = 0
          offsetY = (height - drawHeight) / 2
        }
      
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)
        
       
        croppedUrl.value = canvas.value.toDataURL('image/jpeg', 0.9)
        isLoading.value = false
        console.log(`Aperçu généré pour ${props.platform.name}`)
      } catch (error) {
        console.error(`Erreur lors du recadrage pour ${props.platform.name}:`, error)
        imageError.value = true
        isLoading.value = false
      }
    }
    
    img.onerror = () => {
      console.error(`Erreur de chargement de l'image pour ${props.platform.name}`)
      imageError.value = true
      isLoading.value = false
    }
    
    img.src = props.imageUrl
  } catch (error) {
    console.error('Erreur lors du recadrage:', error)
    imageError.value = true
    isLoading.value = false
  }
}

function downloadImage() {
  if (!croppedUrl.value) return
  
  const a = document.createElement('a')
  a.href = croppedUrl.value
  a.download = `${props.platform.name.toLowerCase()}-crop.jpg`
  a.click()
}

onMounted(() => {
  if (props.imageUrl) {
    cropImage()
  }
})


watch(() => props.imageUrl, (newUrl) => {
  if (newUrl) {
    isLoading.value = true
    imageError.value = false
    croppedUrl.value = '' 
    cropImage()
  }
}, { immediate: true })
</script>

<template>
  <div class="preview-item">
    <div class="item-header">
      <div class="item-info">
        <h4>{{ platform.name }}</h4>
        <span class="dimensions">{{ platform.width }}x{{ platform.height }}</span>
      </div>
      <div class="item-status">
        <span v-if="isLoading" class="status-badge loading">⏳ Génération</span>
        <span v-else-if="imageError" class="status-badge error">❌ Erreur</span>
        <span v-else-if="croppedUrl" class="status-badge success" style="display: none;"></span>
        <span v-else class="status-badge pending">⏸️ En attente</span>
      </div>
    </div>
    
    <div class="item-content">
      <div class="preview-container">
        <div v-if="isLoading" class="loading-state">
          <div class="spinner"></div>
          <span>Génération en cours...</span>
        </div>
        
        <div v-else-if="imageError" class="error-state">
          <span>Erreur de chargement</span>
        </div>
        
        <img 
          v-else-if="croppedUrl"
          :src="croppedUrl" 
          :alt="platform.name"
          @load="handleImageLoad"
          @error="handleImageError"
          class="preview-image"
        />
        
        <div v-else class="empty-state">
          <span>Aucune image</span>
        </div>
      </div>
    </div>
    
    <div class="item-actions">
      <button 
        @click="downloadImage" 
        :disabled="!croppedUrl || imageError"
        class="download-btn"
      >
       
        <span class="btn-text">Télécharger</span>
      </button>
    </div>
    
  
    <canvas ref="canvas" style="display: none;"></canvas>
  </div>
</template>
