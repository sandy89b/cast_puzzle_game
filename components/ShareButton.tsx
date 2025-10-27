'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface ShareButtonProps {
  attempts: number
  timeElapsed: number
  score: number
  puzzleTitle: string
  onShare?: () => void
}

export default function ShareButton({ 
  attempts, 
  timeElapsed, 
  score, 
  puzzleTitle,
  onShare 
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false)
  const [isSharing, setIsSharing] = useState(false)

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const generateShareText = (): string => {
    const attemptText = attempts === 1 ? '1 attempt' : `${attempts} attempts`
    return `🎬 Test your Movie & TV skill with Cast Party!

I just solved today's puzzle in ${attemptText} with ${score} points! Can you beat my score?

Play now:`
  }

  const handleShare = async () => {
    setIsSharing(true)
    
    const shareText = generateShareText()
    const shareUrl = window.location.origin

    // Check if we're on mobile
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

    try {
      if (navigator.share) {
        // Use native share on mobile/supported browsers
        // This will allow sharing via SMS, WhatsApp, etc. on mobile
        const shareData = {
          title: '🎬 Cast Party - Daily Movie & TV Puzzle',
          text: shareText,
          url: shareUrl
        }
        await navigator.share(shareData)
        onShare?.()
      } else if (isMobile) {
        // Fallback for mobile without Web Share API: Try SMS
        const smsText = encodeURIComponent(`${shareText} ${shareUrl}`)
        window.location.href = `sms:?&body=${smsText}`
        onShare?.()
      } else {
        // Desktop fallback: Copy to clipboard
        const fullText = `${shareText} ${shareUrl}`
        await navigator.clipboard.writeText(fullText)
        setCopied(true)
        setTimeout(() => setCopied(false), 3000)
        onShare?.()
      }
    } catch (error: any) {
      // User cancelled or error occurred
      if (error.name !== 'AbortError') {
        console.error('Share failed:', error)
        // Try clipboard fallback
        try {
          const fullText = `${shareText} ${shareUrl}`
          await navigator.clipboard.writeText(fullText)
          setCopied(true)
          setTimeout(() => setCopied(false), 3000)
        } catch (clipboardError) {
          console.error('Clipboard failed:', clipboardError)
        }
      }
    } finally {
      setIsSharing(false)
    }
  }

  return (
    <motion.button
      onClick={handleShare}
      disabled={isSharing}
      className="w-full inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-green-600 via-green-700 to-green-600 hover:from-green-700 hover:via-green-800 hover:to-green-700 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-green-500/40 hover:shadow-green-500/60 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-green-700 text-xs sm:text-sm"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.5 }}
    >
      {copied ? (
        <>
          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>Link Copied to Clipboard!</span>
        </>
      ) : isSharing ? (
        <>
          <svg className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Sharing...</span>
        </>
      ) : (
        <>
          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="hidden sm:inline">Invite Friends to Play</span>
          <span className="sm:hidden">Share</span>
        </>
      )}
    </motion.button>
  )
}

