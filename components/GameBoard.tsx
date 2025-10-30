'use client'

import { motion } from 'framer-motion'
import type { BoardSlot } from '@/types/game'

interface GameBoardProps {
  rows: BoardSlot[][]
}

const tileClasses = {
  empty: 'border-2 border-green-700 bg-white text-gray-300',
  correct: 'border-2 border-green-700 bg-gradient-to-br from-[#57bc45] via-[#6fd854] to-[#57bc45] text-white shadow-lg shadow-[#57bc45]/40 font-black',
  present: 'border-2 border-yellow-500 bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 text-[#083c09] shadow-lg shadow-yellow-500/40 font-bold',
  'present-other-word': 'border-2 border-orange-500 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/40 font-bold',
  absent: 'border-2 border-gray-300 bg-gradient-to-br from-gray-400 to-gray-500 text-white',
  space: '',
  visible: 'border-2 border-green-700 bg-gradient-to-br from-[#57bc45]/10 to-[#57bc45]/20 text-[#083c09] shadow-md shadow-[#57bc45]/10',
}

export default function GameBoard({ rows }: GameBoardProps) {
  return (
    <div className="flex flex-col gap-1.5 sm:gap-2 md:gap-3 py-3 sm:py-4 w-full">
      {rows.map((row, rowIndex) => (
        <motion.div
          key={rowIndex}
          className="flex justify-center gap-0.5 sm:gap-1 md:gap-1.5 mx-auto w-full overflow-x-auto px-1"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: rowIndex * 0.1, ease: 'easeOut' }}
        >
          <div className="flex gap-0.5 sm:gap-1 md:gap-1.5 mx-auto">
            {row.map((tile, tileIndex) => {
              if (tile.state === 'space') {
                return <div key={`space-${tileIndex}`} className="w-1.5 sm:w-2 md:w-3 flex-shrink-0" />
              }

              return (
                <motion.div
                  key={`tile-${tileIndex}`}
                  className={`grid h-8 w-5 sm:h-12 sm:w-9 md:h-14 md:w-11 flex-shrink-0 place-items-center rounded-md sm:rounded-lg md:rounded-xl text-xs sm:text-base md:text-lg font-bold uppercase tracking-wider ${tileClasses[tile.state as keyof typeof tileClasses] || tileClasses.empty}`}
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
          </div>
        </motion.div>
      ))}
    </div>
  )
}

