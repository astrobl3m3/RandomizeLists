import { useState, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Play, ArrowsClockwise, ListBullets, Sparkle, DownloadSimple, UploadSimple } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { toast, Toaster } from 'sonner'

function App() {
  const [inputText, setInputText] = useKV('input-text', '')
  const [selectedHistory, setSelectedHistory] = useKV<string[]>('selected-history', [])
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentDisplay, setCurrentDisplay] = useState<string>('')
  const [lastSelected, setLastSelected] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const items = (inputText || '')
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0)

  const availableItems = items.filter(item => !(selectedHistory || []).includes(item))
  const totalRounds = items.length
  const currentRound = (selectedHistory || []).length
  const allItemsSelected = availableItems.length === 0 && items.length > 0

  const canRun = availableItems.length >= 1 && !isAnimating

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
    setLastSelected('')
    
    const animationDuration = 3000
    const fastCycleDuration = 2000
    const slowCycleDuration = 1000
    const fastInterval = 50
    const slowInterval = 150

    let elapsed = 0
    const startTime = Date.now()
    let spinSoundTimer: number

    const fastCycle = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * availableItems.length)
      setCurrentDisplay(availableItems[randomIndex])
      playSpinSound()
      
      elapsed = Date.now() - startTime
      if (elapsed >= fastCycleDuration) {
        clearInterval(fastCycle)
        
        const slowCycle = setInterval(() => {
          const randomIndex = Math.floor(Math.random() * availableItems.length)
          setCurrentDisplay(availableItems[randomIndex])
          playSpinSound()
          
          elapsed = Date.now() - startTime
          if (elapsed >= animationDuration) {
            clearInterval(slowCycle)
            
            const finalIndex = Math.floor(Math.random() * availableItems.length)
            const winner = availableItems[finalIndex]
            setCurrentDisplay(winner)
            setLastSelected(winner)
            
            playRevealSound()
            triggerConfetti()
            
            setTimeout(() => {
              setSelectedHistory(current => [...(current || []), winner])
              setIsAnimating(false)
            }, 500)
          }
        }, slowInterval)
      }
    }, fastInterval)
  }

  const handleReset = () => {
    setSelectedHistory([])
    setCurrentDisplay('')
    setLastSelected('')
  }

  const downloadHistory = () => {
    if (!selectedHistory || selectedHistory.length === 0) {
      toast.error('No history to download')
      return
    }

    const data = {
      timestamp: new Date().toISOString(),
      selectionHistory: selectedHistory,
      totalItems: items.length,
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
    if (!inputText || inputText.trim().length === 0) {
      toast.error('No input data to download')
      return
    }

    const blob = new Blob([inputText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `input-items-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('Input data downloaded successfully')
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
          } else {
            toast.error('Invalid history file format')
          }
        } catch (error) {
          toast.error('Failed to parse JSON file')
        }
      } else if (file.name.endsWith('.txt')) {
        setInputText(content)
        toast.success('Input data loaded successfully')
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
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.json"
        onChange={handleFileUpload}
        className="hidden"
      />
      
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-2 text-gradient">
            SuperFun Random Selector
          </h1>
          <p className="text-muted-foreground text-lg">
            The most exciting way to pick a winner!
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <Card className="p-6 border-2 border-border bg-card">
              <div className="flex items-center gap-2 mb-4">
                <ListBullets className="w-6 h-6 text-accent" weight="bold" />
                <h2 className="text-2xl font-bold">Enter Your Items</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Add items to select from (one per line)
              </p>
              <Textarea
                id="item-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="John Doe&#10;Jane Smith&#10;Alex Johnson&#10;..."
                className="min-h-[300px] text-base font-mono resize-none focus:border-accent focus:glow-accent transition-all"
                disabled={isAnimating}
              />
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Total items: <span className="font-bold text-foreground">{items.length}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Remaining: <span className="font-bold text-accent">{availableItems.length}</span>
                </p>
              </div>
              <div className="flex gap-2 mt-4">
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
                  disabled={!inputText || inputText.trim().length === 0}
                >
                  <DownloadSimple className="w-4 h-4 mr-2" weight="bold" />
                  Download
                </Button>
              </div>
            </Card>

            {(selectedHistory || []).length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-6 border-2 border-border bg-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Selection History</h3>
                    <Button
                      onClick={downloadHistory}
                      variant="outline"
                      size="sm"
                      className="border-accent/50 hover:bg-accent/10 hover:border-accent"
                    >
                      <DownloadSimple className="w-4 h-4 mr-2" weight="bold" />
                      Download
                    </Button>
                  </div>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className="space-y-2">
                      {(selectedHistory || []).map((item, index) => (
                        <motion.div
                          key={`${item}-${index}`}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                        >
                          <Badge variant="outline" className="bg-accent/20 text-accent border-accent shrink-0">
                            #{index + 1}
                          </Badge>
                          <span className="font-medium">{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </Card>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <Card className="p-8 border-2 border-accent/50 bg-card relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `repeating-linear-gradient(
                    45deg,
                    oklch(0.75 0.15 230),
                    oklch(0.75 0.15 230) 10px,
                    transparent 10px,
                    transparent 20px
                  ), repeating-linear-gradient(
                    -45deg,
                    oklch(0.65 0.25 310),
                    oklch(0.65 0.25 310) 10px,
                    transparent 10px,
                    transparent 20px
                  )`
                }}
              />
              
              <div className="relative z-10">
                <div className="flex items-center justify-center gap-3 mb-6">
                  <Sparkle className="w-8 h-8 text-accent" weight="fill" />
                  <h2 className="text-3xl font-bold">Selection Display</h2>
                  <Sparkle className="w-8 h-8 text-accent" weight="fill" />
                </div>

                {totalRounds > 0 && (
                  <div className="text-center mb-6">
                    <Badge className="bg-primary text-primary-foreground text-lg px-4 py-2">
                      Round {currentRound + (isAnimating ? 1 : 0)} of {totalRounds}
                    </Badge>
                  </div>
                )}

                <div
                  className={`min-h-[300px] flex items-center justify-center p-8 rounded-xl border-4 ${
                    isAnimating
                      ? 'border-accent bg-accent/10 glow-accent'
                      : 'border-primary/30 bg-primary/5'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {currentDisplay ? (
                      <motion.div
                        key={currentDisplay}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{
                          scale: lastSelected === currentDisplay ? [1, 1.1, 1] : 1,
                          opacity: 1
                        }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-center"
                      >
                        <p
                          className={`font-bold break-words ${
                            lastSelected === currentDisplay
                              ? 'text-accent text-5xl md:text-7xl'
                              : 'text-foreground text-4xl md:text-6xl'
                          }`}
                          style={{ letterSpacing: '-0.02em' }}
                        >
                          {currentDisplay}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-center"
                      >
                        <p className="text-muted-foreground text-2xl">
                          {items.length === 0
                            ? 'Add items to get started'
                            : allItemsSelected
                            ? 'All items selected! Click Reset to start over'
                            : 'Click RUN to select'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-8 flex justify-center">
                  {allItemsSelected ? (
                    <Button
                      onClick={handleReset}
                      size="lg"
                      className="px-12 py-8 text-2xl font-bold bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-xl shadow-2xl hover:scale-105 transition-all"
                    >
                      <ArrowsClockwise className="w-8 h-8 mr-3" weight="bold" />
                      RESET
                    </Button>
                  ) : (
                    <Button
                      onClick={runSelection}
                      disabled={!canRun}
                      size="lg"
                      className={`px-12 py-8 text-2xl font-bold rounded-xl shadow-2xl transition-all ${
                        canRun
                          ? 'bg-gradient-to-r from-primary to-secondary hover:scale-105 glow-primary'
                          : 'bg-muted text-muted-foreground cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-8 h-8 mr-3" weight="fill" />
                      {isAnimating ? 'SPINNING...' : 'RUN'}
                    </Button>
                  )}
                </div>

                {items.length > 0 && items.length < 2 && (
                  <p className="text-center text-destructive text-sm mt-4">
                    Add at least 2 items to run the selector
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  )
}

export default App