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

    try {
      // Call the API endpoint instead of direct database access
      const response = await fetch('/api/admin/puzzles/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ puzzles: previewData }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to import puzzles')
      }

      if (data.success) {
        setSuccess(data.message)
        setTimeout(() => {
          onSuccess()
          handleClose()
        }, 2000)
      } else {
        setError(`Failed to import puzzles. ${data.errors?.slice(0, 3).join('; ')}`)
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
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-amber-950/90 via-amber-900/80 to-black/90 border-2 border-amber-700/40 rounded-3xl shadow-2xl shadow-amber-900/20">
        <div className="sticky top-0 z-10 bg-gradient-to-b from-amber-900/95 to-amber-900/80 backdrop-blur-sm border-b-2 border-amber-700/40 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
              Import Puzzles from CSV/Excel
            </h2>
            <button
              onClick={handleClose}
              className="text-amber-300 hover:text-amber-100 transition-colors cursor-pointer"
              disabled={importing}
            >
              <span className="text-2xl">✕</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Instructions */}
          <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-blue-200 mb-2">📋 File Format Instructions</h3>
            <p className="text-blue-200/80 text-sm mb-3">
              Your CSV or Excel file should include the following columns:
            </p>
            <ul className="text-blue-200/70 text-sm space-y-1 list-disc list-inside">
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
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 rounded-lg text-blue-200 font-medium transition-all duration-300 text-sm"
              >
                <span>📥</span>
                Download CSV Template
              </button>
              <button
                onClick={() => downloadTemplate('xlsx')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600/20 hover:bg-green-600/30 border border-green-500/40 rounded-lg text-green-200 font-medium transition-all duration-300 text-sm"
              >
                <span>📥</span>
                Download Excel Template
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <label className="block text-amber-200 font-semibold">Upload CSV or Excel File</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              disabled={importing}
              className="w-full px-4 py-3 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-600/20 file:text-amber-200 file:font-semibold hover:file:bg-amber-600/30 transition-all duration-300"
            />
            <p className="text-amber-300/60 text-xs">Supported formats: CSV (.csv), Excel (.xlsx, .xls)</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-950/30 border border-green-900/40 rounded-xl p-4 text-green-200">
              {success}
            </div>
          )}

          {/* Preview */}
          {previewData && previewData.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-amber-200">
                Preview ({previewData.length} puzzle{previewData.length !== 1 ? 's' : ''})
              </h3>
              <div className="max-h-96 overflow-auto bg-black/40 border border-amber-900/40 rounded-xl">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-amber-900/60 border-b border-amber-700/40">
                    <tr>
                      <th className="px-3 py-2 text-left text-amber-200">#</th>
                      <th className="px-3 py-2 text-left text-amber-200">Title</th>
                      <th className="px-3 py-2 text-left text-amber-200">Solution</th>
                      <th className="px-3 py-2 text-left text-amber-200">Type</th>
                      <th className="px-3 py-2 text-left text-amber-200">Hints</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((puzzle, index) => (
                      <tr key={index} className="border-b border-amber-900/20 hover:bg-amber-900/10">
                        <td className="px-3 py-2 text-amber-300">{index + 1}</td>
                        <td className="px-3 py-2 text-amber-100">{puzzle.title || <span className="text-red-400">Missing</span>}</td>
                        <td className="px-3 py-2 text-amber-100">{puzzle.solution || <span className="text-red-400">Missing</span>}</td>
                        <td className="px-3 py-2 text-amber-200">{puzzle.puzzle_type}</td>
                        <td className="px-3 py-2 text-amber-200">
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
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-amber-800/40">
            <button
              onClick={handleClose}
              disabled={importing}
              className="px-6 py-3 bg-amber-950/30 border-2 border-amber-800/40 hover:border-amber-700/50 text-amber-200 font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!previewData || previewData.length === 0 || importing}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {importing ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                  Importing...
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

