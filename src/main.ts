import './style.css'
import { beadColors } from './beadColors'
import { 
  createIcons, 
  Upload, 
  Settings, 
  BarChart2, 
  Save, 
  LayoutGrid, 
  Sparkles,
  ZoomIn,
  ZoomOut,
  Maximize
} from 'lucide'

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <div class="space-y-8">
    <header class="text-center">
      <div class="flex justify-center mb-4">
        <div class="p-3 bg-indigo-500/20 rounded-2xl">
          <i data-lucide="sparkles" class="text-indigo-400 w-10 h-10"></i>
        </div>
      </div>
      <h1 class="text-4xl font-bold text-white mb-2">Bead Master Pro</h1>
      <p class="text-slate-400">Transform your photos into pixel bead art</p>
    </header>

    <main class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Controls Column -->
      <div class="lg:col-span-1 space-y-6">
        <div class="card">
          <div class="flex items-center gap-2 mb-4">
            <i data-lucide="settings" class="text-indigo-400 w-5 h-5"></i>
            <h2 class="text-xl font-semibold text-white text-left">Settings</h2>
          </div>
          
          <div class="space-y-4 text-left">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <label class="text-sm font-medium text-slate-300">Target Resolution</label>
                <div class="flex items-center gap-2">
                  <input type="checkbox" id="lock-aspect-checkbox" checked class="w-3 h-3 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500">
                  <label for="lock-aspect-checkbox" class="text-[10px] text-slate-500 uppercase cursor-pointer">Lock Aspect</label>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <input type="number" id="width-input" value="52" min="10" max="1000" class="w-full">
                <span class="text-slate-500">×</span>
                <input type="number" id="height-input" value="52" min="10" max="1000" class="w-full">
              </div>
              <p class="text-xs text-slate-500">Standard board: 29x29</p>
            </div>

            <div class="space-y-2">
              <label for="color-count-select" class="text-sm font-medium text-slate-300">Color Palette</label>
              <select id="color-count-select" class="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="24">24 Colors (Essential)</option>
                <option value="48">48 Colors</option>
                <option value="72">72 Colors</option>
                <option value="96" selected>96 Colors</option>
                <option value="120">120 Colors</option>
                <option value="144">144 Colors</option>
                <option value="221">221 Colors</option>
                <option value="264">264 Colors</option>
                <option value="291">291 Colors (Full Series)</option>
              </select>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label for="dither-slider" class="text-sm font-medium text-slate-300">Dithering Strength</label>
                <span id="dither-value" class="text-xs text-indigo-400 font-mono">0%</span>
              </div>
              <input type="range" id="dither-slider" min="0" max="100" value="0" class="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500">
              <p class="text-[10px] text-slate-500">Lower for cleaner blocks, higher for more detail.</p>
            </div>

            <div id="upload-zone" class="drop-zone mt-4">
              <i data-lucide="upload" class="text-slate-500 w-12 h-12"></i>
              <div class="text-center">
                <p class="text-sm font-medium text-slate-300">Click to upload or drag & drop</p>
                <p class="text-xs text-slate-500">PNG, JPG, WEBP</p>
              </div>
              <input type="file" id="file-input" class="hidden" accept="image/*">
            </div>
          </div>
        </div>

        <div id="stats-card" class="card hidden text-left">
          <div class="flex items-center gap-2 mb-4">
            <i data-lucide="bar-chart-2" class="text-indigo-400 w-5 h-5"></i>
            <h2 class="text-xl font-semibold text-white">Bead Statistics</h2>
          </div>
          <div id="bead-stats-list" class="space-y-2 max-h-96 overflow-y-auto pr-2">
          </div>
        </div>
      </div>

      <!-- Preview Column -->
      <div class="lg:col-span-2 space-y-6">
        <div class="card flex flex-col items-center justify-center min-h-[500px] relative">
          <!-- Zoom Controls -->
          <div id="zoom-controls" class="absolute top-4 right-4 flex flex-col gap-2 z-10 hidden">
            <button id="zoom-in-btn" class="p-2 bg-slate-700/80 hover:bg-indigo-600 rounded-lg backdrop-blur-sm transition-all" title="Zoom In">
              <i data-lucide="zoom-in" class="w-5 h-5"></i>
            </button>
            <button id="zoom-out-btn" class="p-2 bg-slate-700/80 hover:bg-indigo-600 rounded-lg backdrop-blur-sm transition-all" title="Zoom Out">
              <i data-lucide="zoom-out" class="w-5 h-5"></i>
            </button>
            <button id="zoom-reset-btn" class="p-2 bg-slate-700/80 hover:bg-indigo-600 rounded-lg backdrop-blur-sm transition-all" title="Reset Zoom">
              <i data-lucide="maximize" class="w-5 h-5"></i>
            </button>
          </div>

          <div id="preview-placeholder" class="text-slate-500 text-center">
            <i data-lucide="layout-grid" class="w-16 h-16 mx-auto mb-4 opacity-20"></i>
            <p>Upload an image to see the result</p>
          </div>
          <div id="result-container" class="hidden w-full h-[600px] overflow-auto p-8 flex items-start justify-center cursor-grab active:cursor-grabbing bg-slate-900/50 rounded-lg">
            <canvas id="bead-canvas" class="shadow-2xl origin-top transition-transform duration-200 antialiased"></canvas>
          </div>
        </div>
        
        <div id="actions-bar" class="flex justify-center gap-4 hidden">
          <button id="save-img-btn" class="flex items-center gap-2 bg-slate-700 hover:bg-slate-600">
            <i data-lucide="save" class="w-4 h-4"></i>
            Save Image
          </button>
        </div>
      </div>
    </main>

    <footer class="text-center py-8 border-t border-slate-800">
      <p class="text-slate-500 text-sm">© 2025 Bead Master Pro · Professional Pixel Art Generator</p>
    </footer>
  </div>
`

// Initialize Lucide Icons
createIcons({
  icons: {
    Upload, Settings, BarChart2, Save, LayoutGrid, Sparkles, ZoomIn, ZoomOut, Maximize
  }
})

// DOM Elements
const uploadZone = document.getElementById('upload-zone')!
const fileInput = document.getElementById('file-input') as HTMLInputElement
const widthInput = document.getElementById('width-input') as HTMLInputElement
const heightInput = document.getElementById('height-input') as HTMLInputElement
const ditherSlider = document.getElementById('dither-slider') as HTMLInputElement
const ditherValueLabel = document.getElementById('dither-value')!
const lockAspectCheckbox = document.getElementById('lock-aspect-checkbox') as HTMLInputElement
const colorCountSelect = document.getElementById('color-count-select') as HTMLSelectElement
const resultContainer = document.getElementById('result-container')!
const previewPlaceholder = document.getElementById('preview-placeholder')!
const beadCanvas = document.getElementById('bead-canvas') as HTMLCanvasElement
const statsCard = document.getElementById('stats-card')!
const statsList = document.getElementById('bead-stats-list')!
const actionsBar = document.getElementById('actions-bar')!
const saveImgBtn = document.getElementById('save-img-btn')!
const zoomControls = document.getElementById('zoom-controls')!
const zoomInBtn = document.getElementById('zoom-in-btn')!
const zoomOutBtn = document.getElementById('zoom-out-btn')!
const zoomResetBtn = document.getElementById('zoom-reset-btn')!

let currentImageUrl: string | null = null
let originalAspectRatio: number = 1
let currentZoom = 1
let latestResult: any = null // Store the latest processing result for export

// Event Listeners
uploadZone.addEventListener('click', () => fileInput.click())

// ... existing drag/drop listeners ...

// Zoom Logic
function updateZoom() {
  beadCanvas.style.transform = `scale(${currentZoom})`
}

zoomInBtn.addEventListener('click', () => {
  currentZoom = Math.min(currentZoom + 0.2, 5)
  updateZoom()
})

zoomOutBtn.addEventListener('click', () => {
  currentZoom = Math.max(currentZoom - 0.2, 0.2)
  updateZoom()
})

zoomResetBtn.addEventListener('click', () => {
  currentZoom = 1
  updateZoom()
})

// Mouse wheel zoom
resultContainer.addEventListener('wheel', (e) => {
  if (e.ctrlKey) {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    currentZoom = Math.max(0.2, Math.min(5, currentZoom + delta))
    updateZoom()
  }
}, { passive: false })

uploadZone.addEventListener('dragover', (e) => {
  e.preventDefault()
  uploadZone.classList.add('active')
})

uploadZone.addEventListener('dragleave', () => {
  uploadZone.classList.remove('active')
})

uploadZone.addEventListener('drop', (e) => {
  e.preventDefault()
  uploadZone.classList.remove('active')
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    handleFile(files[0])
  }
})

fileInput.addEventListener('change', () => {
  if (fileInput.files && fileInput.files.length > 0) {
    handleFile(fileInput.files[0])
  }
})

widthInput.addEventListener('input', () => {
  if (lockAspectCheckbox.checked && originalAspectRatio) {
    heightInput.value = Math.round(parseInt(widthInput.value) / originalAspectRatio).toString()
  }
  if (currentImageUrl) render()
})

heightInput.addEventListener('input', () => {
  if (lockAspectCheckbox.checked && originalAspectRatio) {
    widthInput.value = Math.round(parseInt(heightInput.value) * originalAspectRatio).toString()
  }
  if (currentImageUrl) render()
})

ditherSlider.addEventListener('input', () => {
  ditherValueLabel.textContent = `${ditherSlider.value}%`
  if (currentImageUrl) render()
})

colorCountSelect.addEventListener('change', () => currentImageUrl && render())

// Download & Save Logic
saveImgBtn.addEventListener('click', async () => {
  if (!latestResult) return;

  const width = latestResult.width;
  const height = latestResult.height;
  
  // Set cell size for export (large enough to read the color code)
  const cellSize = 24;
  const gap = 1;
  const padding = 40;
  
  // Create off-screen export canvas
  const exportCanvas = document.createElement('canvas');
  const ctx = exportCanvas.getContext('2d')!;
  
  // Calculate legend space
  const statsArray = Array.from(latestResult.stats.entries()).sort((a: any, b: any) => b[1] - a[1]);
  const itemWidth = 140;
  const itemHeight = 25;
  const gridWidth = width * (cellSize + gap);
  const itemsPerRow = Math.max(1, Math.floor(gridWidth / itemWidth));
  const numRows = Math.ceil(statsArray.length / itemsPerRow);
  const legendHeight = numRows * itemHeight + 80;
  
  exportCanvas.width = gridWidth + padding * 2;
  exportCanvas.height = height * (cellSize + gap) + padding * 2 + legendHeight;
  
  // Draw background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  
  // Draw title
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('Bead Master Pro - Pattern Blueprint', padding, 40);
  
  // Draw Grid & Labels
  const gridOffsetY = 60;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  latestResult.pixels.forEach((row: any[], y: number) => {
    row.forEach((pixel: any, x: number) => {
      const px = padding + x * (cellSize + gap);
      const py = gridOffsetY + y * (cellSize + gap);
      
      // Cell
      ctx.fillStyle = `rgb(${pixel.rgb.join(',')})`;
      ctx.fillRect(px, py, cellSize, cellSize);
      
      // Code Label
      const brightness = (pixel.rgb[0] * 299 + pixel.rgb[1] * 587 + pixel.rgb[2] * 114) / 1000;
      ctx.fillStyle = brightness > 128 ? '#000000' : '#ffffff';
      ctx.font = `bold ${cellSize / 2.5}px Arial`;
      ctx.fillText(pixel.code, px + cellSize / 2, py + cellSize / 2);
    });
  });
  
  // Draw Stats Legend
  const legendY = gridOffsetY + height * (cellSize + gap) + 40;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('Bead Inventory:', padding, legendY);
  
  ctx.font = '14px Arial';
  statsArray.forEach(([code, count]: any, index: number) => {
    const beadInfo = beadColors.find(c => c.code === code)!;
    const row = Math.floor(index / itemsPerRow);
    const col = index % itemsPerRow;
    
    const x = padding + col * itemWidth;
    const y = legendY + 35 + row * itemHeight;
    
    // Color Swatch
    ctx.fillStyle = `rgb(${beadInfo.rgb.join(',')})`;
    ctx.fillRect(x, y, 15, 15);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x, y, 15, 15);
    
    // Label
    ctx.fillStyle = '#000000';
    ctx.fillText(`${code}: ${count}`, x + 25, y + 12);
  });
  
  // Trigger download
  const link = document.createElement('a');
  link.download = 'bead-blueprint-with-labels.png';
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
});

function handleFile(file: File) {
  if (!file.type.startsWith('image/')) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const url = e.target?.result as string
    const img = new Image()
    img.onload = () => {
      originalAspectRatio = img.width / img.height
      currentImageUrl = url
      
      // Initialize inputs based on aspect ratio
      if (lockAspectCheckbox.checked) {
        if (originalAspectRatio > 1) {
          widthInput.value = "52"
          heightInput.value = Math.round(52 / originalAspectRatio).toString()
        } else {
          heightInput.value = "52"
          widthInput.value = Math.round(52 * originalAspectRatio).toString()
        }
      }
      render()
    }
    img.src = url
  }
  reader.readAsDataURL(file)
}

async function render() {
  if (!currentImageUrl) return

  const width = parseInt(widthInput.value)
  const height = parseInt(heightInput.value)
  const ditherStrength = parseInt(ditherSlider.value) / 100
  const colorCount = parseInt(colorCountSelect.value)

  // Guard against extreme resolutions
  if (width * height > 250000) {
    if (!confirm('Large resolutions may take a few seconds to process. Continue?')) {
      return
    }
  }

  try {
    const result = await (await import('./imageProcessor')).processImage(currentImageUrl, width, height, ditherStrength, colorCount)
    latestResult = result // Save result for export
    
    // UI Transitions
    previewPlaceholder.classList.add('hidden')
    resultContainer.classList.remove('hidden')
    statsCard.classList.remove('hidden')
    actionsBar.classList.remove('hidden')
    zoomControls.classList.remove('hidden')

    // Render to Canvas
    const ctx = beadCanvas.getContext('2d')!
    const cellSize = 12
    const gap = 1
    
    beadCanvas.width = width * (cellSize + gap)
    beadCanvas.height = height * (cellSize + gap)
    beadCanvas.style.transform = `scale(${currentZoom})`

    // Fill background
    ctx.fillStyle = '#334155'
    ctx.fillRect(0, 0, beadCanvas.width, beadCanvas.height)

    result.pixels.forEach((row, y) => {
      row.forEach((pixel, x) => {
        const px = x * (cellSize + gap) + gap
        const py = y * (cellSize + gap) + gap
        
        // Draw Square
        ctx.fillStyle = `rgb(${pixel.rgb.join(',')})`
        ctx.fillRect(px, py, cellSize, cellSize)
        
        // Draw subtle highlight (square version)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
        ctx.fillRect(px, py, cellSize, cellSize)
      })
    })

    // Render Stats
    renderStats(result.stats)
    
  } catch (error) {
    console.error('Processing error details:', error)
    alert(`Failed to process image: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function renderStats(stats: Map<string, number>) {
  statsList.innerHTML = ''
  
  const sortedStats = Array.from(stats.entries()).sort((a, b) => b[1] - a[1])
  
  sortedStats.forEach(([code, count]) => {
    const beadInfo = beadColors.find(c => c.code === code)!
    const item = document.createElement('div')
    item.className = 'flex items-center justify-between p-2 bg-slate-900/50 rounded-lg border border-slate-700'
    item.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-6 h-6 rounded-full shadow-inner" style="background-color: rgb(${beadInfo.rgb.join(',')})"></div>
        <div>
          <p class="text-sm font-bold text-white">${code}</p>
          <p class="text-xs text-slate-500">${beadInfo.name}</p>
        </div>
      </div>
      <div class="text-right">
        <p class="text-sm font-mono text-indigo-400">${count}</p>
        <p class="text-[10px] text-slate-600 uppercase">Beads</p>
      </div>
    `
    statsList.appendChild(item)
  })
}
