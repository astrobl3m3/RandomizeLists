import { useState, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { 
  Play, ArrowsClockwise, ListBullets, Sparkle, DownloadSimple, UploadSimple, 
  FloppyDisk, FolderOpen, CaretDown, CaretUp, Lightning, Trash, Faders, Pencil, X
} from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { toast, Toaster } from 'sonner'
import { SpotlightAnimation } from '@/components/SpotlightAnimation'

interface Preset {
  id: string
  name: string
  mode: 'standard' | 'matchmaking'
  lists: { name: string; items: string }[]
}

interface MatchResult {
  items: string[]
  timestamp: number
}

function App() {
  const [presets, setPresets] = useKV<Preset[]>('presets', [])
  const [activePresetId, setActivePresetId] = useKV<string | null>('active-preset', null)
  const [mode, setMode] = useKV<'standard' | 'matchmaking'>('mode', 'standard')
  
  const [lists, setLists] = useKV<{ name: string; items: string }[]>('lists', [{ name: 'Main List', items: '' }])
  const [selectedHistory, setSelectedHistory] = useKV<MatchResult[]>('selected-history', [])
  
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentDisplay, setCurrentDisplay] = useState<string[]>([])
  const [lastSelected, setLastSelected] = useState<string[]>([])
  const [isRevealed, setIsRevealed] = useState(false)
  
  const [itemsPanelOpen, setItemsPanelOpen] = useState(true)
  const [historyPanelOpen, setHistoryPanelOpen] = useState(true)
  
  const [newPresetName, setNewPresetName] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [presetsManagerOpen, setPresetsManagerOpen] = useState(false)
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null)
  const [editingPresetName, setEditingPresetName] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const finalSelectionsRef = useRef<string[]>([])

  const activePreset = (presets || []).find(p => p.id === activePresetId)

  const parseItems = (text: string) => {
    return text
      .split('\n')
      .map(item => item.trim())
      .filter(item => item.length > 0)
  }

  const getAllItemsArrays = () => {
    return (lists || [{ name: 'Main List', items: '' }]).map(list => parseItems(list.items))
  }

  const getAvailableItemsArrays = () => {
    const allArrays = getAllItemsArrays()
    
    if (mode === 'standard') {
      const usedItemsSet = new Set((selectedHistory || []).flatMap(result => result.items))
      return allArrays.map(items => 
        items.filter(item => !usedItemsSet.has(item))
      )
    } else {
      const usedItemsByList = allArrays.map(() => new Set<string>())
      
      ;(selectedHistory || []).forEach(result => {
        result.items.forEach((item, listIndex) => {
          if (listIndex < usedItemsByList.length) {
            usedItemsByList[listIndex].add(item)
          }
        })
      })
      
      return allArrays.map((items, listIndex) => 
        items.filter(item => !usedItemsByList[listIndex].has(item))
      )
    }
  }

  const availableItemsArrays = getAvailableItemsArrays()
  const minAvailable = availableItemsArrays.length > 0 
    ? Math.min(...availableItemsArrays.map(arr => arr.length), ...availableItemsArrays.map(arr => arr.length > 0 ? arr.length : Infinity))
    : 0
  const allItemArrays = getAllItemsArrays()
  const totalRounds = mode === 'standard' 
    ? allItemArrays[0]?.length || 0
    : allItemArrays.length > 0 ? Math.min(...allItemArrays.map(arr => arr.length)) : 0
  const currentRound = (selectedHistory || []).length
  
  const allItemsSelected = mode === 'standard'
    ? availableItemsArrays[0]?.length === 0 && getAllItemsArrays()[0]?.length > 0
    : minAvailable === 0 && totalRounds > 0

  const canRun = mode === 'standard'
    ? availableItemsArrays[0]?.length >= 1 && !isAnimating
    : availableItemsArrays.every(arr => arr.length >= 1) && !isAnimating

  const playSpinSound = () => {
    const audioContext = new AudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1)
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.1)
  }

  const playRevealSound = () => {
    const audioContext = new AudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.3)
    
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.3)
  }

  const triggerConfetti = () => {
    const duration = 3000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min
    }

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      })
    }, 250)
  }

  const runSelection = async () => {
    if (!canRun) return

    setIsAnimating(true)
    setIsRevealed(false)
    
    const animationDuration = 3000
    const fastCycleDuration = 2000
    const fastInterval = 50
    const slowInterval = 150

    const capturedAvailableItems = getAvailableItemsArrays()
    
    const finalSelections = capturedAvailableItems.map(items => {
      if (items.length === 0) return ''
      const randomIndex = Math.floor(Math.random() * items.length)
      return items[randomIndex]
    })
    
    finalSelectionsRef.current = [...finalSelections]
    
    let elapsed = 0
    const startTime = Date.now()
    let fastCycleId: ReturnType<typeof setInterval> | null = null
    let slowCycleId: ReturnType<typeof setInterval> | null = null

    fastCycleId = setInterval(() => {
      const randomSelections = capturedAvailableItems.map(items => {
        if (items.length === 0) return ''
        const randomIndex = Math.floor(Math.random() * items.length)
        return items[randomIndex]
      })
      setCurrentDisplay(randomSelections)
      playSpinSound()
      
      elapsed = Date.now() - startTime
      if (elapsed >= fastCycleDuration) {
        if (fastCycleId) {
          clearInterval(fastCycleId)
          fastCycleId = null
        }
        
        slowCycleId = setInterval(() => {
          elapsed = Date.now() - startTime
          
          if (elapsed >= animationDuration) {
            if (slowCycleId) {
              clearInterval(slowCycleId)
              slowCycleId = null
            }
            
            const selectionsToSave = [...finalSelectionsRef.current]
            
            setCurrentDisplay(selectionsToSave)
            setLastSelected(selectionsToSave)
            setSelectedHistory(current => [...(current || []), { items: selectionsToSave, timestamp: Date.now() }])
            
            setTimeout(() => {
              setIsRevealed(true)
              playRevealSound()
              triggerConfetti()
            }, 50)
            
            setTimeout(() => {
              setIsAnimating(false)
            }, 400)
          } else {
            const randomSelections = capturedAvailableItems.map(items => {
              if (items.length === 0) return ''
              const randomIndex = Math.floor(Math.random() * items.length)
              return items[randomIndex]
            })
            setCurrentDisplay(randomSelections)
            playSpinSound()
          }
        }, slowInterval)
      }
    }, fastInterval)
  }

  const handleReset = () => {
    setIsAnimating(false)
    setIsRevealed(false)
    setCurrentDisplay([])
    setLastSelected([])
    finalSelectionsRef.current = []
    setSelectedHistory([])
    toast.success('Round reset complete')
  }

  const savePreset = () => {
    if (!newPresetName.trim()) {
      toast.error('Please enter a preset name')
      return
    }

    const existingPreset = (presets || []).find(p => p.name.toLowerCase() === newPresetName.trim().toLowerCase())
    if (existingPreset) {
      toast.error('A preset with this name already exists')
      return
    }

    const newPreset: Preset = {
      id: `preset-${Date.now()}`,
      name: newPresetName.trim(),
      mode: mode || 'standard',
      lists: lists || [{ name: 'Main List', items: '' }]
    }

    setPresets(current => [...(current || []), newPreset])
    setActivePresetId(newPreset.id)
    setNewPresetName('')
    setDialogOpen(false)
    toast.success(`Preset "${newPreset.name}" saved`)
  }

  const loadPreset = (presetId: string) => {
    const preset = (presets || []).find(p => p.id === presetId)
    if (!preset) return

    setMode(preset.mode)
    setLists(preset.lists)
    setActivePresetId(presetId)
    setSelectedHistory([])
    setCurrentDisplay([])
    setLastSelected([])
    toast.success(`Loaded preset "${preset.name}"`)
  }

  const deletePreset = (presetId: string) => {
    const preset = (presets || []).find(p => p.id === presetId)
    if (!preset) return

    setPresets(current => (current || []).filter(p => p.id !== presetId))
    if (activePresetId === presetId) {
      setActivePresetId(null)
    }
    toast.success(`Deleted preset "${preset.name}"`)
  }

  const startEditingPreset = (presetId: string) => {
    const preset = (presets || []).find(p => p.id === presetId)
    if (!preset) return
    
    setEditingPresetId(presetId)
    setEditingPresetName(preset.name)
  }

  const savePresetEdit = () => {
    if (!editingPresetId || !editingPresetName.trim()) return

    const existingPreset = (presets || []).find(
      p => p.name.toLowerCase() === editingPresetName.trim().toLowerCase() && p.id !== editingPresetId
    )
    if (existingPreset) {
      toast.error('A preset with this name already exists')
      return
    }

    setPresets(current => 
      (current || []).map(p => 
        p.id === editingPresetId 
          ? { ...p, name: editingPresetName.trim() }
          : p
      )
    )
    
    toast.success('Preset renamed successfully')
    setEditingPresetId(null)
    setEditingPresetName('')
  }

  const cancelPresetEdit = () => {
    setEditingPresetId(null)
    setEditingPresetName('')
  }

  const addList = () => {
    setLists(current => [...(current || []), { name: `List ${((current || []).length + 1)}`, items: '' }])
  }

  const updateList = (index: number, field: 'name' | 'items', value: string) => {
    setLists(current => {
      const updated = [...(current || [])]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

  const removeList = (index: number) => {
    if ((lists || []).length <= 1) {
      toast.error('You must have at least one list')
      return
    }
    setLists(current => (current || []).filter((_, i) => i !== index))
  }

  const downloadHistory = () => {
    if (!selectedHistory || selectedHistory.length === 0) {
      toast.error('No history to download')
      return
    }

    const data = {
      timestamp: new Date().toISOString(),
      mode,
      selectionHistory: selectedHistory,
      totalRounds,
      completed: allItemsSelected
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `selection-history-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('History downloaded successfully')
  }

  const downloadInputData = () => {
    if (mode === 'standard') {
      const text = (lists || [])[0]?.items || ''
      if (!text.trim()) {
        toast.error('No input data to download')
        return
      }

      const blob = new Blob([text], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `input-items-${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success('Input data downloaded successfully')
    } else {
      const data = {
        mode: 'matchmaking',
        lists: lists || []
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `matchmaking-lists-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success('Lists downloaded successfully')
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      
      if (file.name.endsWith('.json')) {
        try {
          const data = JSON.parse(content)
          if (data.selectionHistory && Array.isArray(data.selectionHistory)) {
            setSelectedHistory(data.selectionHistory)
            toast.success('History loaded successfully')
          } else if (data.mode === 'matchmaking' && data.lists) {
            setMode('matchmaking')
            setLists(data.lists)
            toast.success('Matchmaking lists loaded successfully')
          } else {
            toast.error('Invalid file format')
          }
        } catch (error) {
          toast.error('Failed to parse JSON file')
        }
      } else if (file.name.endsWith('.txt')) {
        if (mode === 'standard') {
          setLists([{ name: 'Main List', items: content }])
          toast.success('Input data loaded successfully')
        } else {
          toast.error('Use JSON format for matchmaking mode')
        }
      } else {
        toast.error('Please upload a .txt or .json file')
      }
    }

    reader.onerror = () => {
      toast.error('Failed to read file')
    }

    reader.readAsText(file)
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-2 sm:p-4 md:p-8">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.json"
        onChange={handleFileUpload}
        className="hidden"
      />
      <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-1rem)] sm:h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 md:mb-6 flex-shrink-0"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4 mb-2 md:mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-gradient">SPOTLIGHT</h1>
            
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="border-accent/50 hover:bg-accent/10 text-xs sm:text-sm">
                    <FloppyDisk className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" weight="bold" />
                    Save
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Current Configuration</DialogTitle>
                    <DialogDescription>Create a preset to quickly switch between different item lists</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="preset-name">Preset Name</Label>
                      <Input
                        id="preset-name"
                        value={newPresetName}
                        onChange={(e) => setNewPresetName(e.target.value)}
                        placeholder="e.g., Team A, Class Names..."
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={savePreset}>Save Preset</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {(presets || []).length > 0 && (
                <>
                  <Select value={activePresetId || undefined} onValueChange={loadPreset}>
                    <SelectTrigger className="w-[140px] sm:w-[180px] md:w-[200px] border-accent/50 text-xs sm:text-sm">
                      <FolderOpen className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" weight="bold" />
                      <SelectValue placeholder="Load" />
                    </SelectTrigger>
                    <SelectContent>
                      {(presets || []).map(preset => (
                        <SelectItem key={preset.id} value={preset.id}>
                          {preset.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Dialog open={presetsManagerOpen} onOpenChange={setPresetsManagerOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="border-accent/50 hover:bg-accent/10">
                        <Faders className="w-3 h-3 sm:w-4 sm:h-4" weight="bold" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh]">
                      <DialogHeader>
                        <DialogTitle>Manage Presets</DialogTitle>
                        <DialogDescription>View, rename, or delete your saved presets</DialogDescription>
                      </DialogHeader>
                      <ScrollArea className="max-h-[60vh] pr-4">
                        <div className="space-y-2">
                          {(presets || []).length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">No presets saved yet</p>
                          ) : (
                            (presets || []).map(preset => (
                              <div
                                key={preset.id}
                                className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                                  activePresetId === preset.id
                                    ? 'border-primary bg-primary/10'
                                    : 'border-border bg-card hover:bg-muted/50'
                                }`}
                              >
                                {editingPresetId === preset.id ? (
                                  <div className="flex items-center gap-2 flex-1">
                                    <Input
                                      value={editingPresetName}
                                      onChange={(e) => setEditingPresetName(e.target.value)}
                                      className="flex-1"
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') savePresetEdit()
                                        if (e.key === 'Escape') cancelPresetEdit()
                                      }}
                                    />
                                    <Button
                                      size="sm"
                                      onClick={savePresetEdit}
                                      className="shrink-0"
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={cancelPresetEdit}
                                      className="shrink-0"
                                    >
                                      <X className="w-4 h-4" weight="bold" />
                                    </Button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg">{preset.name}</h3>
                                        {activePresetId === preset.id && (
                                          <Badge variant="outline" className="bg-primary/20 text-primary border-primary">
                                            Active
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-muted-foreground">
                                        {preset.mode === 'matchmaking' ? 'Match Making' : 'Standard'} • {preset.lists.length} list{preset.lists.length !== 1 ? 's' : ''}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {activePresetId !== preset.id && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => loadPreset(preset.id)}
                                        >
                                          Load
                                        </Button>
                                      )}
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => startEditingPreset(preset.id)}
                                      >
                                        <Pencil className="w-4 h-4" weight="bold" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => deletePreset(preset.id)}
                                        className="text-destructive hover:text-destructive"
                                      >
                                        <Trash className="w-4 h-4" weight="bold" />
                                      </Button>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                </>
              )}
            </div>
          </div>
          
          {activePreset && (
            <div className="text-center">
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary">
                Active: {activePreset.name}
              </Badge>
            </div>
          )}
        </motion.div>

        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          <div className="lg:w-80 xl:w-96 flex-shrink-0 space-y-4 flex flex-col min-h-0 max-h-full overflow-hidden">
            <Collapsible open={itemsPanelOpen} onOpenChange={setItemsPanelOpen} className="flex flex-col min-h-0 overflow-hidden">
              <Card className="border-2 border-border bg-card flex flex-col min-h-0 overflow-hidden">
                <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <ListBullets className="w-5 h-5 text-accent" weight="bold" />
                    <h2 className="text-lg font-bold">Items & Lists</h2>
                  </div>
                  {itemsPanelOpen ? (
                    <CaretUp className="w-5 h-5 text-muted-foreground" weight="bold" />
                  ) : (
                    <CaretDown className="w-5 h-5 text-muted-foreground" weight="bold" />
                  )}
                </CollapsibleTrigger>
                
                <CollapsibleContent className="flex-1 min-h-0 overflow-hidden flex flex-col">
                  <ScrollArea className="flex-1 min-h-0">
                    <div className="px-4 pb-4 space-y-4">
                      <Tabs value={mode} onValueChange={(v) => setMode(v as 'standard' | 'matchmaking')}>
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="standard">Standard</TabsTrigger>
                          <TabsTrigger value="matchmaking">
                            <Lightning className="w-4 h-4 mr-2" weight="fill" />
                            Match Making
                          </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="standard" className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            Add items to select from (one per line)
                          </p>
                          <Textarea
                            id="item-input"
                            value={(lists || [])[0]?.items || ''}
                            onChange={(e) => updateList(0, 'items', e.target.value)}
                            placeholder="John Doe&#10;Jane Smith&#10;Alex Johnson&#10;..."
                            className="min-h-[200px] max-h-[50vh] text-base font-mono resize-y focus:border-accent focus:glow-accent transition-all"
                            disabled={isAnimating}
                          />
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                              Total: <span className="font-bold text-foreground">{getAllItemsArrays()[0]?.length || 0}</span>
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Remaining: <span className="font-bold text-accent">{availableItemsArrays[0]?.length || 0}</span>
                            </p>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="matchmaking" className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            Create multiple lists to match items together
                          </p>
                          <div className="max-h-[40vh] overflow-y-auto">
                            <div className="space-y-4 pr-2">
                              {(lists || []).map((list, index) => (
                                <div key={index} className="space-y-2 p-4 rounded-lg bg-muted/30">
                                  <div className="flex items-center justify-between gap-2">
                                    <Input
                                      value={list.name}
                                      onChange={(e) => updateList(index, 'name', e.target.value)}
                                      className="font-bold"
                                      disabled={isAnimating}
                                    />
                                    {(lists || []).length > 1 && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeList(index)}
                                        disabled={isAnimating}
                                      >
                                        <Trash className="w-4 h-4" weight="bold" />
                                      </Button>
                                    )}
                                  </div>
                                  <Textarea
                                    value={list.items}
                                    onChange={(e) => updateList(index, 'items', e.target.value)}
                                    placeholder="Item 1&#10;Item 2&#10;Item 3&#10;..."
                                    className="min-h-[100px] max-h-[200px] text-sm font-mono resize-y"
                                    disabled={isAnimating}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    Total: {parseItems(list.items).length} | 
                                    Remaining: {availableItemsArrays[index]?.length || 0}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <Button
                            onClick={addList}
                            variant="outline"
                            className="w-full border-accent/50 hover:bg-accent/10"
                            disabled={isAnimating}
                          >
                            + Add List
                          </Button>
                        </TabsContent>
                      </Tabs>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={() => fileInputRef.current?.click()}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-accent/50 hover:bg-accent/10 hover:border-accent"
                        >
                          <UploadSimple className="w-4 h-4 mr-2" weight="bold" />
                          Upload
                        </Button>
                        <Button
                          onClick={downloadInputData}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-accent/50 hover:bg-accent/10 hover:border-accent"
                        >
                          <DownloadSimple className="w-4 h-4 mr-2" weight="bold" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </ScrollArea>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {(selectedHistory || []).length > 0 && (
              <Collapsible open={historyPanelOpen} onOpenChange={setHistoryPanelOpen} className="flex-shrink-0">
                <Card className="border-2 border-border bg-card overflow-hidden">
                  <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors flex-shrink-0">
                    <h3 className="text-lg font-bold">History</h3>
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation()
                          downloadHistory()
                        }}
                        variant="outline"
                        size="sm"
                        className="border-accent/50 hover:bg-accent/10 hover:border-accent"
                      >
                        <DownloadSimple className="w-4 h-4" weight="bold" />
                      </Button>
                      {historyPanelOpen ? (
                        <CaretUp className="w-5 h-5 text-muted-foreground" weight="bold" />
                      ) : (
                        <CaretDown className="w-5 h-5 text-muted-foreground" weight="bold" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <ScrollArea className="max-h-[30vh]">
                      <div className="px-4 pb-4">
                        <div className="space-y-2">
                          {(selectedHistory || []).map((result, index) => (
                            <div
                              key={`${result.timestamp}-${index}`}
                              className="p-3 rounded-lg bg-muted/50 text-sm"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="bg-accent/20 text-accent border-accent shrink-0 text-xs">
                                  #{index + 1}
                                </Badge>
                              </div>
                              <div className="space-y-2">
                                {result.items.length === 1 ? (
                                  <span className="font-medium block">{result.items[0]}</span>
                                ) : (
                                  result.items.map((item, i) => (
                                    <div key={i} className="flex flex-col gap-1">
                                      <Badge variant="secondary" className="text-xs w-fit">
                                        {(lists || [])[i]?.name || `List ${i + 1}`}
                                      </Badge>
                                      <span className="font-medium pl-2">{item}</span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </ScrollArea>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="flex-1 flex items-center justify-center"
          >
            <Card className="w-full max-w-4xl p-8 md:p-12 border-2 border-accent/50 bg-card relative overflow-hidden">
              <SpotlightAnimation isAnimating={isAnimating} isRevealed={isRevealed} />
              
              <div className="relative z-10">
                <div className="flex items-center justify-center gap-3 mb-8">
                  <Sparkle className="w-10 h-10 text-accent" weight="fill" />
                  <h2 className="text-4xl md:text-5xl font-bold">in the Spot...</h2>
                  <Sparkle className="w-10 h-10 text-accent" weight="fill" />
                </div>

                {totalRounds > 0 && (
                  <div className="text-center mb-8">
                    <Badge className="bg-primary text-primary-foreground text-xl px-6 py-3">
                      Round {currentRound + (isAnimating ? 1 : 0)} of {totalRounds}
                    </Badge>
                  </div>
                )}

                <div
                  className={`min-h-[400px] flex items-center justify-center p-12 rounded-xl border-4 ${
                    isAnimating
                      ? 'border-accent bg-accent/10 glow-accent'
                      : lastSelected.length > 0 && !isAnimating
                      ? 'border-accent/50 bg-accent/5'
                      : 'border-primary/30 bg-primary/5'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {currentDisplay.length > 0 ? (
                      <motion.div
                        key={currentDisplay.join('-')}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{
                          scale: isRevealed ? [1, 1.1, 1] : 1,
                          opacity: 1
                        }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-center w-full"
                      >
                        {currentDisplay.length === 1 ? (
                          <p
                            className={`font-bold break-words ${
                              isRevealed || (!isAnimating && lastSelected.length > 0)
                                ? 'text-accent text-6xl md:text-8xl'
                                : 'text-foreground text-5xl md:text-7xl'
                            }`}
                            style={{ letterSpacing: '-0.02em' }}
                          >
                            {currentDisplay[0]}
                          </p>
                        ) : (
                          <div className="space-y-6">
                            {currentDisplay.map((item, i) => (
                              <div key={i} className="space-y-2">
                                <Badge 
                                  variant="outline" 
                                  className={`text-base ${
                                    isRevealed || (!isAnimating && lastSelected.length > 0)
                                      ? 'bg-accent/30 text-accent border-accent' 
                                      : 'bg-primary/20 text-primary border-primary'
                                  }`}
                                >
                                  {(lists || [])[i]?.name || `List ${i + 1}`}
                                </Badge>
                                <p
                                  className={`font-bold break-words ${
                                    isRevealed || (!isAnimating && lastSelected.length > 0)
                                      ? 'text-accent text-4xl md:text-6xl'
                                      : 'text-foreground text-3xl md:text-5xl'
                                  }`}
                                >
                                  {item}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-center"
                      >
                        <p className="text-muted-foreground text-3xl">
                          {totalRounds === 0
                            ? 'Add items to get started'
                            : allItemsSelected
                            ? 'All items selected! Click Reset to start over'
                            : 'Click RUN to select'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-10 flex justify-center gap-6">
                  <Button
                    onClick={handleReset}
                    size="lg"
                    variant="outline"
                    className="px-10 py-7 text-2xl font-bold border-2 border-secondary hover:bg-secondary/20 rounded-xl"
                  >
                    <ArrowsClockwise className="w-7 h-7 mr-2" weight="bold" />
                    RESET
                  </Button>
                  
                  <Button
                    onClick={runSelection}
                    disabled={!canRun}
                    size="lg"
                    className={`px-16 py-7 text-3xl font-bold rounded-xl shadow-2xl transition-all ${
                      canRun
                        ? 'bg-gradient-to-r from-primary to-secondary hover:scale-105 glow-primary'
                        : 'bg-muted text-muted-foreground cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-9 h-9 mr-3" weight="fill" />
                    {isAnimating ? 'SPINNING...' : 'RUN'}
                  </Button>
                </div>

                {totalRounds === 0 && (
                  <p className="text-center text-muted-foreground text-base mt-6">
                    Add items to your list{mode === 'matchmaking' ? 's' : ''} to get started
                  </p>
                )}
                {totalRounds > 0 && !canRun && !isAnimating && !allItemsSelected && (
                  <p className="text-center text-destructive text-base mt-6">
                    {mode === 'matchmaking' 
                      ? 'All lists must have at least 1 remaining item'
                      : 'Add at least 1 item to continue'}
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App
