/**
 * Difficulty Icon and Color Utilities
 * 
 * Provides visual indicators for puzzle difficulty levels
 */

export function getDifficultyIcon(difficulty: string): string {
  const icons: Record<string, string> = {
    'Easy': '🟢',
    'Standard': '🟡', 
    'Hard': '🟠',
    'Expert': '🔴'
  }
  return icons[difficulty] || '⚪'
}

export function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    'Easy': 'bg-green-100 text-green-800 border-green-300',
    'Standard': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'Hard': 'bg-orange-100 text-orange-800 border-orange-300',
    'Expert': 'bg-red-100 text-red-800 border-red-300'
  }
  return colors[difficulty] || 'bg-gray-100 text-gray-800 border-gray-300'
}

