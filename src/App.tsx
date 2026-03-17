import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Play, ArrowsClockwise, ListBullets, Sparkle } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'

function App() {
  const [inputText, setInputText] = useKV('input-text', '')
  const [selectedHistory, setSelectedHistory] = useKV<string[]>('selected-history', [])
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentDisplay, setCurrentDisplay] = useState<string>('')
  const [lastSelected, setLastSelected] = useState<string>('')

  const items = (inputText || '')
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0)

  const availableItems = items.filter(item => !(selectedHistory || []).includes(item))
  const totalRounds = items.length
  const currentRound = (selectedHistory || []).length
  const allItemsSelected = availableItems.length === 0 && items.length > 0

  const canRun = availableItems.length >= 1 && !isAnimating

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

    const fastCycle = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * availableItems.length)
      setCurrentDisplay(availableItems[randomIndex])
      
      elapsed = Date.now() - startTime
      if (elapsed >= fastCycleDuration) {
        clearInterval(fastCycle)
        
        const slowCycle = setInterval(() => {
          const randomIndex = Math.floor(Math.random() * availableItems.length)
          setCurrentDisplay(availableItems[randomIndex])
          
          elapsed = Date.now() - startTime
          if (elapsed >= animationDuration) {
            clearInterval(slowCycle)
            
            const finalIndex = Math.floor(Math.random() * availableItems.length)
            const winner = availableItems[finalIndex]
            setCurrentDisplay(winner)
            setLastSelected(winner)
            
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

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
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
            </Card>

            {(selectedHistory || []).length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-6 border-2 border-border bg-card">
                  <h3 className="text-xl font-bold mb-4">Selection History</h3>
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
                        {lastSelected === currentDisplay && (
                          <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-accent text-2xl font-bold mt-4"
                          >
                            🎉 WINNER! 🎉
                          </motion.p>
                        )}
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
    </div>
  )
}

export default App