'use client'

import { motion } from 'framer-motion'
import type { BoardSlot } from '@/types/game'

interface GameBoardProps {
  rows: BoardSlot[][]
}

const tileClasses = {
  empty: 'border-2 border-amber-900/30 bg-gradient-to-br from-amber-950/20 to-black/40 text-amber-800/40',
  correct: 'border-2 border-amber-400/60 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/40 font-black',
  present: 'border-2 border-amber-500/50 bg-gradient-to-br from-amber-600 via-amber-700 to-amber-800 text-amber-100 shadow-lg shadow-amber-600/30 font-bold',
  absent: 'border-2 border-amber-950/50 bg-gradient-to-br from-stone-800 to-stone-900 text-stone-500',
  space: '',
  visible: 'border-2 border-amber-500/40 bg-gradient-to-br from-amber-900/30 to-amber-950/30 text-amber-200 shadow-md shadow-amber-600/20',
}

export default function GameBoard({ rows }: GameBoardProps) {
  return (
    <div className="flex flex-col gap-3 py-4">
      {rows.map((row, rowIndex) => (
        <motion.div
          key={rowIndex}
          className="flex justify-center gap-1.5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: rowIndex * 0.1, ease: 'easeOut' }}
        >
          {row.map((tile, tileIndex) => {
            if (tile.state === 'space') {
              return <div key={`space-${tileIndex}`} className="w-3" />
            }

            return (
              <motion.div
                key={`tile-${tileIndex}`}
                className={`grid h-14 w-11 place-items-center rounded-xl text-lg font-bold uppercase tracking-wider ${tileClasses[tile.state]}`}
                initial={{ scale: 0.8, opacity: 0, rotateY: -90 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  rotateY: 0,
                }}
                whileHover={{
                  scale: 1.08,
                  y: -3,
                  transition: { duration: 0.2 }
                }}
                transition={{ 
                  duration: 0.4, 
                  delay: rowIndex * 0.1 + tileIndex * 0.04, 
                  ease: [0.34, 1.56, 0.64, 1]
                }}
              >
                {tile.char}
              </motion.div>
            )
          })}
        </motion.div>
      ))}
    </div>
  )
}

