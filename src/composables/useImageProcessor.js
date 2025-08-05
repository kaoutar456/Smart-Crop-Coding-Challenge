import { ref, computed, watch, readonly } from 'vue'

export function useImageProcessor() {

  const images = ref([])
  const processedImages = ref([])
  const isProcessing = ref(false)
  const processingProgress = ref(0)
  const error = ref(null)

  // Transformations réactives
  const transforms = ref({
    crop: { enabled: false, x: 0, y: 0, width: 100, height: 100 },
    resize: { enabled: false, width: 800, height: 600, maintainAspectRatio: true },
    rotate: { enabled: false, angle: 0 },
    flip: { enabled: false, horizontal: false, vertical: false },
    brightness: { enabled: false, value: 0 },
    contrast: { enabled: false, value: 1 },
    saturation: { enabled: false, value: 1 },
    blur: { enabled: false, radius: 0 },
    sharpen: { enabled: false, amount: 0 },
    grayscale: { enabled: false },
    sepia: { enabled: false },
    invert: { enabled: false }
  })

  // Computed properties pour les transformations actives
  const activeTransforms = computed(() => {
    return Object.entries(transforms.value)
      .filter(([, config]) => config.enabled)
      .map(([name, config]) => ({ name, ...config }))
  })

  const hasActiveTransforms = computed(() => activeTransforms.value.length > 0)

  
  function addImages(newImages) {
    if (!Array.isArray(newImages)) {
      newImages = [newImages]
    }
    images.value = [...images.value, ...newImages]
    processImages()
  }


  function removeImage(index) {
    if (index >= 0 && index < images.value.length) {
      images.value.splice(index, 1)
      if (index < processedImages.value.length) {
        processedImages.value.splice(index, 1)
      }
    }
  }

  
  function clearImages() {
    images.value = []
    processedImages.value = []
    error.value = null
  }


  function updateTransform(transformName, config) {
    if (transforms.value[transformName]) {
      transforms.value[transformName] = { ...transforms.value[transformName], ...config }
    }
  }

 
  function toggleTransform(transformName, enabled) {
    if (transforms.value[transformName]) {
      transforms.value[transformName].enabled = enabled
    }
  }

 
  function resetTransforms() {
    Object.keys(transforms.value).forEach(key => {
      transforms.value[key].enabled = false
    })
  }

 
  async function applyTransforms(imageUrl) {
    return new Promise((resolve, reject) => {
      if (!imageUrl) {
        reject(new Error('No image URL provided'))
        return
      }

      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      if (!ctx) {
        reject(new Error('Canvas 2D context not supported'))
        return
      }

      const img = new Image()
      
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        try {
         
          let { width, height } = img
          
        
          if (transforms.value.resize.enabled) {
            width = transforms.value.resize.width
            height = transforms.value.resize.height
          }
          
          canvas.width = width
          canvas.height = height
          
         
          ctx.save()
          
      
          if (transforms.value.rotate.enabled) {
            const angle = transforms.value.rotate.angle * Math.PI / 180
            ctx.translate(width / 2, height / 2)
            ctx.rotate(angle)
            ctx.translate(-width / 2, -height / 2)
          }
      
          if (transforms.value.flip.enabled) {
            if (transforms.value.flip.horizontal) {
              ctx.scale(-1, 1)
              ctx.translate(-width, 0)
            }
            if (transforms.value.flip.vertical) {
              ctx.scale(1, -1)
              ctx.translate(0, -height)
            }
          }
          
      
          ctx.drawImage(img, 0, 0, width, height)
          
     
          if (transforms.value.brightness.enabled || 
              transforms.value.contrast.enabled || 
              transforms.value.saturation.enabled) {
            applyColorFilters(ctx, width, height)
          }
          
          if (transforms.value.blur.enabled) {
            applyBlur(ctx, width, height)
          }
          
          if (transforms.value.sharpen.enabled) {
            applySharpen(ctx, width, height)
          }
          
          if (transforms.value.grayscale.enabled) {
            applyGrayscale(ctx, width, height)
          }
          
          if (transforms.value.sepia.enabled) {
            applySepia(ctx, width, height)
          }
          
          if (transforms.value.invert.enabled) {
            applyInvert(ctx, width, height)
          }
          
          ctx.restore()
          
        
          resolve(canvas.toDataURL('image/jpeg', 0.9))
        } catch (err) {
          reject(err)
        }
      }
      
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = imageUrl
    })
  }

  // Fonction pour appliquer les filtres de couleur
  function applyColorFilters(ctx, width, height) {
    try {
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      
      for (let i = 0; i < data.length; i += 4) {
        let r = data[i]
        let g = data[i + 1]
        let b = data[i + 2]
        
        // Appliquer la luminosité
        if (transforms.value.brightness.enabled) {
          const brightness = transforms.value.brightness.value
          r += brightness
          g += brightness
          b += brightness
        }
        
        // Appliquer le contraste
        if (transforms.value.contrast.enabled) {
          const contrast = transforms.value.contrast.value
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast))
          r = factor * (r - 128) + 128
          g = factor * (g - 128) + 128
          b = factor * (b - 128) + 128
        }
        
        // Appliquer la saturation
        if (transforms.value.saturation.enabled) {
          const saturation = transforms.value.saturation.value
          const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b
          r = gray + saturation * (r - gray)
          g = gray + saturation * (g - gray)
          b = gray + saturation * (b - gray)
        }
        
        data[i] = Math.max(0, Math.min(255, r))
        data[i + 1] = Math.max(0, Math.min(255, g))
        data[i + 2] = Math.max(0, Math.min(255, b))
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying color filters:', err)
    }
  }

 
  function applyBlur(ctx, width, height) {
    try {
      const radius = transforms.value.blur.radius
      if (radius <= 0) return
      
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      const tempData = new Uint8ClampedArray(data)
      
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let r = 0, g = 0, b = 0, a = 0, count = 0
          
          for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
              const nx = x + dx
              const ny = y + dy
              
              if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                const index = (ny * width + nx) * 4
                r += tempData[index]
                g += tempData[index + 1]
                b += tempData[index + 2]
                a += tempData[index + 3]
                count++
              }
            }
          }
          
          if (count > 0) {
            const index = (y * width + x) * 4
            data[index] = r / count
            data[index + 1] = g / count
            data[index + 2] = b / count
            data[index + 3] = a / count
          }
        }
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying blur:', err)
    }
  }

  
  function applySharpen(ctx, width, height) {
    try {
      const amount = transforms.value.sharpen.amount
      if (amount <= 0) return
      
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      const tempData = new Uint8ClampedArray(data)
      
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          for (let c = 0; c < 3; c++) {
            const index = (y * width + x) * 4 + c
            const current = tempData[index]
            const neighbors = [
              tempData[((y - 1) * width + x) * 4 + c],
              tempData[((y + 1) * width + x) * 4 + c],
              tempData[(y * width + x - 1) * 4 + c],
              tempData[(y * width + x + 1) * 4 + c]
            ]
            
            const avg = neighbors.reduce((sum, val) => sum + val, 0) / neighbors.length
            data[index] = Math.max(0, Math.min(255, current + amount * (current - avg)))
          }
        }
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying sharpen:', err)
    }
  }

  
  function applyGrayscale(ctx, width, height) {
    try {
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.2989 * data[i] + 0.5870 * data[i + 1] + 0.1140 * data[i + 2]
        data[i] = gray
        data[i + 1] = gray
        data[i + 2] = gray
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying grayscale:', err)
    }
  }

  
  function applySepia(ctx, width, height) {
    try {
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        
        data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189))
        data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168))
        data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131))
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying sepia:', err)
    }
  }


  function applyInvert(ctx, width, height) {
    try {
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i]
        data[i + 1] = 255 - data[i + 1]
        data[i + 2] = 255 - data[i + 2]
      }
      
      ctx.putImageData(imageData, 0, 0)
    } catch (err) {
      console.error('Error applying invert:', err)
    }
  }

  async function processImages() {
    if (images.value.length === 0) {
      processedImages.value = []
      return
    }

    isProcessing.value = true
    processingProgress.value = 0
    error.value = null

    try {
      const processed = []
      
      for (let i = 0; i < images.value.length; i++) {
        const imageUrl = images.value[i]
        
        if (hasActiveTransforms.value) {
          const processedUrl = await applyTransforms(imageUrl)
          processed.push(processedUrl)
        } else {
          processed.push(imageUrl)
        }
        
        processingProgress.value = ((i + 1) / images.value.length) * 100
      }
      
      processedImages.value = processed
    } catch (err) {
      error.value = err.message
      console.error('Error processing images:', err)
    } finally {
      isProcessing.value = false
      processingProgress.value = 0
    }
  }

  
  watch(transforms, () => {
    if (images.value.length > 0) {
      processImages()
    }
  }, { deep: true })

  
  return {
  
    images: readonly(images),
    processedImages: readonly(processedImages),
    isProcessing: readonly(isProcessing),
    processingProgress: readonly(processingProgress),
    error: readonly(error),
    transforms: readonly(transforms),
    activeTransforms,
    hasActiveTransforms,
    
 
    addImages,
    removeImage,
    clearImages,
    updateTransform,
    toggleTransform,
    resetTransforms,
    processImages
  }
} 