'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'

interface ImportPuzzlesModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

interface ParsedPuzzle {
  title: string
  solution: string
  puzzle_type: string
  difficulty: string
  starting_points: number
  hint_allowance: number
  status: string
  hint1?: string
  hint1_cost?: number
  hint2?: string
  hint2_cost?: number
  hint3?: string
  hint3_cost?: number
}

export default function ImportPuzzlesModal({ isOpen, onClose, onSuccess }: ImportPuzzlesModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [previewData, setPreviewData] = useState<ParsedPuzzle[] | null>(null)
  const [progress, setProgress] = useState({
    current: 0,
    total: 0,
    percentage: 0,
    status: ''
  })

  const normalizeColumnName = (name: string): string => {
    // Normalize column names to handle various formats
    const normalized = name.toLowerCase().trim().replace(/\s+/g, '_').replace(/[#]/g, '')
    return normalized
  }

  const getFieldValue = (puzzle: any, fieldVariations: string[]): string => {
    // Try to get value from multiple possible field names
    for (const field of fieldVariations) {
      if (puzzle[field] !== undefined && puzzle[field] !== null && puzzle[field] !== '') {
        return String(puzzle[field]).trim()
      }
    }
    return ''
  }

  const parseCSV = (text: string): ParsedPuzzle[] => {
    const lines = text.split('\n').filter(line => line.trim())
    if (lines.length < 2) throw new Error('CSV file must have at least a header row and one data row')

    const originalHeaders = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    const headers = originalHeaders.map(h => normalizeColumnName(h))
    const puzzles: ParsedPuzzle[] = []

    for (let i = 1; i < lines.length; i++) {
      const values: string[] = []
      let currentValue = ''
      let insideQuotes = false

      // Parse CSV with quote handling
      for (let j = 0; j < lines[i].length; j++) {
        const char = lines[i][j]
        if (char === '"') {
          insideQuotes = !insideQuotes
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue.trim().replace(/^"|"$/g, ''))
          currentValue = ''
        } else {
          currentValue += char
        }
      }
      values.push(currentValue.trim().replace(/^"|"$/g, ''))

      const puzzle: any = {}
      headers.forEach((header, index) => {
        const value = values[index] || ''
        puzzle[header] = value
      })

      // Try multiple column name variations
      const title = getFieldValue(puzzle, ['title', 'name', 'movie', 'answer', 'solution', 'movie_tv_show'])
      const solution = getFieldValue(puzzle, ['solution', 'answer', 'title', 'name', 'movie'])
      
      puzzles.push({
        title: title,
        solution: solution || title, // Use title as solution if solution is missing
        puzzle_type: getFieldValue(puzzle, ['puzzle_type', 'type', 'movie_tv_show', 'category']) || 'movie',
        difficulty: getFieldValue(puzzle, ['difficulty', 'level']) || 'medium',
        starting_points: parseInt(getFieldValue(puzzle, ['starting_points', 'points', 'start_points']) || '100'),
        hint_allowance: parseInt(getFieldValue(puzzle, ['hint_allowance', 'hints', 'max_hints']) || '3'),
        status: getFieldValue(puzzle, ['status', 'state']) || 'draft',
        hint1: getFieldValue(puzzle, ['hint1', 'hint_1', 'hint_1', 'hint1_text']),
        hint1_cost: parseInt(getFieldValue(puzzle, ['hint1_cost', 'hint_1_cost', 'hint1cost']) || '5'),
        hint2: getFieldValue(puzzle, ['hint2', 'hint_2', 'hint_2', 'hint2_text']),
        hint2_cost: parseInt(getFieldValue(puzzle, ['hint2_cost', 'hint_2_cost', 'hint2cost']) || '10'),
        hint3: getFieldValue(puzzle, ['hint3', 'hint_3', 'hint_3', 'hint3_text']),
        hint3_cost: parseInt(getFieldValue(puzzle, ['hint3_cost', 'hint_3_cost', 'hint3cost']) || '15'),
      })
    }

    return puzzles
  }

  const parseExcel = async (file: File): Promise<ParsedPuzzle[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result
          const workbook = XLSX.read(data, { type: 'binary' })
          
          // Get first sheet
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          
          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
          
          if (jsonData.length < 2) {
            throw new Error('Excel file must have at least a header row and one data row')
          }
          
          const originalHeaders = (jsonData[0] as any[]).map(h => String(h).trim())
          const headers = originalHeaders.map(h => normalizeColumnName(h))
          const puzzles: ParsedPuzzle[] = []
          
          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i] as any[]
            
            // Skip empty rows
            if (!row || row.every(cell => !cell || String(cell).trim() === '')) {
              continue
            }
            
            const puzzle: any = {}
            
            headers.forEach((header, index) => {
              puzzle[header] = row[index] !== undefined && row[index] !== null ? String(row[index]).trim() : ''
            })
            
            // Try multiple column name variations
            const title = getFieldValue(puzzle, ['title', 'name', 'movie', 'answer', 'solution', 'movie_tv_show'])
            const solution = getFieldValue(puzzle, ['solution', 'answer', 'title', 'name', 'movie'])
            
            puzzles.push({
              title: title,
              solution: solution || title, // Use title as solution if solution is missing
              puzzle_type: getFieldValue(puzzle, ['puzzle_type', 'type', 'movie_tv_show', 'category']) || 'movie',
              difficulty: getFieldValue(puzzle, ['difficulty', 'level']) || 'medium',
              starting_points: parseInt(getFieldValue(puzzle, ['starting_points', 'points', 'start_points']) || '100'),
              hint_allowance: parseInt(getFieldValue(puzzle, ['hint_allowance', 'hints', 'max_hints']) || '3'),
              status: getFieldValue(puzzle, ['status', 'state']) || 'draft',
              hint1: getFieldValue(puzzle, ['hint1', 'hint_1', 'hint_1', 'hint1_text']),
              hint1_cost: parseInt(getFieldValue(puzzle, ['hint1_cost', 'hint_1_cost', 'hint1cost']) || '5'),
              hint2: getFieldValue(puzzle, ['hint2', 'hint_2', 'hint_2', 'hint2_text']),
              hint2_cost: parseInt(getFieldValue(puzzle, ['hint2_cost', 'hint_2_cost', 'hint2cost']) || '10'),
              hint3: getFieldValue(puzzle, ['hint3', 'hint_3', 'hint_3', 'hint3_text']),
              hint3_cost: parseInt(getFieldValue(puzzle, ['hint3_cost', 'hint_3_cost', 'hint3cost']) || '15'),
            })
          }
          
          resolve(puzzles)
        } catch (err: any) {
          reject(err)
        }
      }
      
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsBinaryString(file)
    })
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    setError(null)
    setSuccess(null)
    setPreviewData(null)

    try {
      const fileExtension = selectedFile.name.split('.').pop()?.toLowerCase()
      let parsed: ParsedPuzzle[]
      
      if (fileExtension === 'csv') {
        const text = await selectedFile.text()
        parsed = parseCSV(text)
      } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        parsed = await parseExcel(selectedFile)
      } else {
        throw new Error('Unsupported file format. Please use CSV, XLS, or XLSX files.')
      }
      
      setPreviewData(parsed)
    } catch (err: any) {
      setError(`Error parsing file: ${err.message}`)
    }
  }

  const handleImport = async () => {
    if (!previewData || previewData.length === 0) {
      setError('No data to import')
      return
    }

    setImporting(true)
    setError(null)
    setSuccess(null)
    setProgress({
      current: 0,
      total: previewData.length,
      percentage: 0,
      status: 'Starting import...'
    })

    try {
      // Use the streaming API endpoint
      const response = await fetch('/api/admin/puzzles/import-stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ puzzles: previewData }),
      })

      if (!response.ok) {
        throw new Error('Failed to start import')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body')
      }

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.type === 'progress') {
                setProgress({
                  current: data.current,
                  total: data.total,
                  percentage: data.percentage,
                  status: data.status
                })
              } else if (data.type === 'complete') {
                if (data.success) {
                  setSuccess(data.message)
                  setTimeout(() => {
                    onSuccess()
                    handleClose()
                  }, 2000)
                } else {
                  setError(`Import failed: ${data.message}`)
                }
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError)
            }
          }
        }
      }
    } catch (err: any) {
      setError(`Import failed: ${err.message}`)
    } finally {
      setImporting(false)
    }
  }

  const handleClose = () => {
    setFile(null)
    setError(null)
    setSuccess(null)
    setPreviewData(null)
    setProgress({
      current: 0,
      total: 0,
      percentage: 0,
      status: ''
    })
    onClose()
  }

  const downloadTemplate = (format: 'csv' | 'xlsx') => {
    if (format === 'csv') {
      const template = `title,solution,puzzle_type,difficulty,starting_points,hint_allowance,status,hint1,hint1_cost,hint2,hint2_cost,hint3,hint3_cost
"The Shawshank Redemption","The Shawshank Redemption",movie,medium,100,3,draft,"Tim Robbins",5,"Morgan Freeman",10,"Directed by Frank Darabont",15
"Breaking Bad","Breaking Bad",tv_show,hard,125,3,draft,"Bryan Cranston",5,"Aaron Paul",10,"Created by Vince Gilligan",15`

      const blob = new Blob([template], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'puzzle_import_template.csv'
      a.click()
      window.URL.revokeObjectURL(url)
    } else {
      // Create Excel template
      const data = [
        ['title', 'solution', 'puzzle_type', 'difficulty', 'starting_points', 'hint_allowance', 'status', 'hint1', 'hint1_cost', 'hint2', 'hint2_cost', 'hint3', 'hint3_cost'],
        ['The Shawshank Redemption', 'The Shawshank Redemption', 'movie', 'medium', 100, 3, 'draft', 'Tim Robbins', 5, 'Morgan Freeman', 10, 'Directed by Frank Darabont', 15],
        ['Breaking Bad', 'Breaking Bad', 'tv_show', 'hard', 125, 3, 'draft', 'Bryan Cranston', 5, 'Aaron Paul', 10, 'Created by Vince Gilligan', 15],
        ['Inception', 'Inception', 'movie', 'hard', 120, 3, 'live', 'Leonardo DiCaprio', 5, 'Directed by Christopher Nolan', 10, 'Dream within a dream', 15],
      ]
      
      const worksheet = XLSX.utils.aoa_to_sheet(data)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Puzzles')
      
      // Generate Excel file
      XLSX.writeFile(workbook, 'puzzle_import_template.xlsx')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border-2 border-[#57bc45]/30 rounded-3xl shadow-2xl">
        <div className="sticky top-0 z-10 bg-white backdrop-blur-sm border-b-2 border-[#57bc45]/30 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
              Import Puzzles from CSV/Excel
            </h2>
            <button
              onClick={handleClose}
              className="text-[#083c09]/70 hover:text-[#083c09] transition-colors cursor-pointer"
              disabled={importing}
            >
              <span className="text-2xl">✕</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">📋 File Format Instructions</h3>
            <p className="text-blue-800 text-sm mb-3">
              Your CSV or Excel file should include the following columns:
            </p>
            <ul className="text-blue-700 text-sm space-y-1 list-disc list-inside">
              <li><strong>title</strong> (required): The display title of the puzzle</li>
              <li><strong>solution</strong> (required): The actual answer</li>
              <li><strong>puzzle_type</strong> (optional): movie or tv_show (default: movie)</li>
              <li><strong>difficulty</strong> (optional): easy, medium, or hard</li>
              <li><strong>starting_points</strong> (optional): Starting points (default: 100)</li>
              <li><strong>hint_allowance</strong> (optional): Number of hints (default: 3)</li>
              <li><strong>status</strong> (optional): draft, scheduled, live, or archived (default: draft)</li>
              <li><strong>hint1, hint2, hint3</strong> (optional): Hint text</li>
              <li><strong>hint1_cost, hint2_cost, hint3_cost</strong> (optional): Cost for each hint</li>
            </ul>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => downloadTemplate('csv')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 border-2 border-blue-300 rounded-lg text-blue-900 font-medium transition-all duration-300 text-sm"
              >
                <span>📥</span>
                Download CSV Template
              </button>
              <button
                onClick={() => downloadTemplate('xlsx')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 hover:bg-green-200 border-2 border-green-300 rounded-lg text-green-900 font-medium transition-all duration-300 text-sm"
              >
                <span>📥</span>
                Download Excel Template
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <label className="block text-[#083c09] font-semibold">Upload CSV or Excel File</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              disabled={importing}
              className="w-full px-4 py-3 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#57bc45]/20 file:text-[#083c09] file:font-semibold hover:file:bg-[#57bc45]/30 transition-all duration-300"
            />
            <p className="text-[#083c09]/60 text-xs">Supported formats: CSV (.csv), Excel (.xlsx, .xls)</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 text-rose-700">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border-2 border-green-300 rounded-xl p-4 text-green-700">
              {success}
            </div>
          )}

          {/* Progress Bar */}
          {importing && progress.total > 0 && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-[#57bc45]/10 to-[#6fd854]/10 border-2 border-[#57bc45]/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-[#083c09] flex items-center gap-2">
                    <span className="text-[#57bc45]">📊</span>
                    Import Progress
                  </h3>
                  <span className="text-sm font-bold text-[#57bc45] bg-white px-3 py-1 rounded-full border border-[#57bc45]/30">
                    {progress.percentage}%
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="relative w-full h-6 bg-white rounded-full border-2 border-[#57bc45]/30 overflow-hidden shadow-inner">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] rounded-full transition-all duration-300 ease-out shadow-lg"
                    style={{ width: `${progress.percentage}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-[#083c09] drop-shadow-sm">
                      {progress.current} / {progress.total}
                    </span>
                  </div>
                </div>
                
                {/* Status Text */}
                <div className="mt-3 text-sm text-[#083c09]/80 font-medium">
                  {progress.status}
                </div>
                
                {/* Additional Progress Info */}
                <div className="mt-2 flex items-center justify-between text-xs text-[#083c09]/60">
                  <span>Puzzles processed</span>
                  <span>{progress.current} of {progress.total}</span>
                </div>
              </div>
            </div>
          )}

          {/* Preview */}
          {previewData && previewData.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-[#083c09]">
                Preview ({previewData.length} puzzle{previewData.length !== 1 ? 's' : ''})
              </h3>
              <div className="max-h-96 overflow-auto bg-[#57bc45]/10 border-2 border-[#57bc45]/30 rounded-xl">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-[#57bc45]/20 border-b-2 border-[#57bc45]">
                    <tr>
                      <th className="px-3 py-2 text-left text-[#083c09] font-semibold">#</th>
                      <th className="px-3 py-2 text-left text-[#083c09] font-semibold">Title</th>
                      <th className="px-3 py-2 text-left text-[#083c09] font-semibold">Solution</th>
                      <th className="px-3 py-2 text-left text-[#083c09] font-semibold">Type</th>
                      <th className="px-3 py-2 text-left text-[#083c09] font-semibold">Hints</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((puzzle, index) => (
                      <tr key={index} className="border-b border-[#57bc45]/20 hover:bg-[#57bc45]/20">
                        <td className="px-3 py-2 text-[#083c09]">{index + 1}</td>
                        <td className="px-3 py-2 text-[#083c09]">{puzzle.title || <span className="text-red-600">Missing</span>}</td>
                        <td className="px-3 py-2 text-[#083c09]">{puzzle.solution || <span className="text-red-600">Missing</span>}</td>
                        <td className="px-3 py-2 text-[#083c09]">{puzzle.puzzle_type}</td>
                        <td className="px-3 py-2 text-[#083c09]">
                          {[puzzle.hint1, puzzle.hint2, puzzle.hint3].filter(Boolean).length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[#57bc45]/30">
            <button
              onClick={handleClose}
              disabled={importing}
              className="px-6 py-3 bg-white border-2 border-[#57bc45]/40 hover:border-[#57bc45] text-[#083c09] font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!previewData || previewData.length === 0 || importing}
              className="px-6 py-3 bg-gradient-to-r from-[#57bc45] to-[#6fd854] hover:from-[#6fd854] hover:to-[#57bc45] text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-[#57bc45]/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {importing ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Importing {progress.current}/{progress.total}...
                </span>
              ) : (
                `Import ${previewData?.length || 0} Puzzle${previewData?.length !== 1 ? 's' : ''}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

