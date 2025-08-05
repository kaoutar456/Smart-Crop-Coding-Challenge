<script setup>
import { ref, computed } from 'vue'
import PlatformPreview from './PlatformPreview.vue'
import { platforms } from '../data/platforms.js'

const props = defineProps({
  imageUrl: String
})

const selectedPlatforms = ref(['Facebook', 'Instagram', 'Twitter', 'LinkedIn']) // Plateformes par défaut

const availablePlatforms = computed(() => {
  return platforms.map(platform => ({
    name: platform.app,
    selected: selectedPlatforms.value.includes(platform.app)
  }))
})

const selectedPlatformData = computed(() => {
  return platforms.filter(platform => selectedPlatforms.value.includes(platform.app))
})

function togglePlatform(platformName) {
  const index = selectedPlatforms.value.indexOf(platformName)
  if (index > -1) {
    selectedPlatforms.value.splice(index, 1)
  } else {
    selectedPlatforms.value.push(platformName)
  }
}

function selectAllPlatforms() {
  selectedPlatforms.value = platforms.map(p => p.app)
}

function clearAllPlatforms() {
  selectedPlatforms.value = []
}
</script>

<template>
  <div class="previews-container">
    <!-- Sélection des plateformes -->
    <div class="platform-selector">
      <h3>Sélectionner les plateformes</h3>
      <div class="platform-buttons">
        <button 
          @click="selectAllPlatforms" 
          class="select-all-btn"
        >
          Tout sélectionner
        </button>
        <button 
          @click="clearAllPlatforms" 
          class="clear-all-btn"
        >
          Tout effacer
        </button>
      </div>
      
      <div class="platform-grid">
        <button
          v-for="platform in availablePlatforms"
          :key="platform.name"
          @click="togglePlatform(platform.name)"
          :class="['platform-btn', { 'selected': platform.selected }]"
        >
          {{ platform.name }}
        </button>
      </div>
    </div>

    <!-- Aperçus des plateformes sélectionnées -->
    <div v-if="selectedPlatformData.length > 0" class="previews-grid">
      <div 
        v-for="platform in selectedPlatformData" 
        :key="platform.app"
        class="platform-section"
      >
        <h3>{{ platform.app }}</h3>
        
        <div class="sizes-grid">
          <PlatformPreview
            v-for="size in platform.sizes"
            :key="`${platform.app}-${size.name}`"
            :platform="{ name: platform.app, ...size }"
            :image-url="imageUrl"
          />
        </div>
      </div>
    </div>
    
    <div v-else class="no-platforms">
      <p>Sélectionnez au moins une plateforme pour voir les aperçus</p>
    </div>
  </div>
</template>
