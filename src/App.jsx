import { useAppStore } from './store'
import { UIOverlay }   from './components/UIOverlay'
import { ARScene }     from './components/ARScene'

function App() {
  return (
    <div className="w-full h-full relative overflow-hidden bg-zinc-950">
      {/* 3D WebXR Canvas */}
      <ARScene />

      {/* 2D HTML Overlay */}
      <UIOverlay />
    </div>
  )
}

export default App
