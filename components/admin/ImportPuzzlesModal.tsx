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
  puzzle_year?: string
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
      // Get the movie/show name from MOVIE/TV_SHOW column - this is BOTH the title and solution
      const movieShowName = getFieldValue(puzzle, ['movie/tv_show', 'movie_tv_show', 'solution', 'answer', 'name', 'movie'])
      
      // Get year/decade value from DECADE/AIRED or YEARS columns (for metadata)
      const yearValue = getFieldValue(puzzle, ['decade/aired', 'decade_aired', 'years'])
      
      // Get the type/category (Movie or TV Show)
      const puzzleType = getFieldValue(puzzle, ['category', 'puzzle_type', 'type']) || 'Movie'
      
      // Get puzzle year as text - store exactly as provided in CSV
      // Valid formats: "1980" or "1980~1998"
      let puzzleYear = getFieldValue(puzzle, ['puzzle_year', 'year', 'release_year'])
      if (!puzzleYear && yearValue) {
        // Use the yearValue as-is if puzzle_year is not provided
        puzzleYear = yearValue
      }
      if (!puzzleYear) {
        puzzleYear = new Date().getFullYear().toString()
      }
      
      // Title is the movie/show name itself
      const title = movieShowName
      const solution = movieShowName
      
      puzzles.push({
        title: title,
        solution: solution,
        puzzle_type: puzzleType,
        puzzle_year: puzzleYear,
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
            // Get the movie/show name from MOVIE/TV_SHOW column - this is BOTH the title and solution
            const movieShowName = getFieldValue(puzzle, ['movie/tv_show', 'movie_tv_show', 'solution', 'answer', 'name', 'movie'])
            
            // Get year/decade value from DECADE/AIRED or YEARS columns (for metadata)
            const yearValue = getFieldValue(puzzle, ['decade/aired', 'decade_aired', 'years'])
            
            // Get the type/category (Movie or TV Show)
            const puzzleType = getFieldValue(puzzle, ['category', 'puzzle_type', 'type']) || 'Movie'
            
            // Get puzzle year as text - store exactly as provided in Excel
            // Valid formats: "1980" or "1980~1998"
            let puzzleYear = getFieldValue(puzzle, ['puzzle_year', 'year', 'release_year'])
            if (!puzzleYear && yearValue) {
              // Use the yearValue as-is if puzzle_year is not provided
              puzzleYear = yearValue
            }
            if (!puzzleYear) {
              puzzleYear = new Date().getFullYear().toString()
            }
            
            // Title is the movie/show name itself
            const title = movieShowName
            const solution = movieShowName
            
            puzzles.push({
              title: title,
              solution: solution,
              puzzle_type: puzzleType,
              puzzle_year: puzzleYear,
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
      const template = `title,solution,puzzle_type,puzzle_year,difficulty,starting_points,hint_allowance,status,hint1,hint1_cost,hint2,hint2_cost,hint3,hint3_cost
"The Shawshank Redemption","The Shawshank Redemption",movie,"1994",medium,100,3,draft,"Tim Robbins",5,"Morgan Freeman",10,"Directed by Frank Darabont",15
"Breaking Bad","Breaking Bad",tv_show,"2008~2013",hard,125,3,draft,"Bryan Cranston",5,"Aaron Paul",10,"Created by Vince Gilligan",15
"Back to the Future","Back to the Future",movie,"1985",medium,100,3,draft,"Michael J. Fox",5,"Christopher Lloyd",10,"Directed by Robert Zemeckis",15`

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
        ['title', 'solution', 'puzzle_type', 'puzzle_year', 'difficulty', 'starting_points', 'hint_allowance', 'status', 'hint1', 'hint1_cost', 'hint2', 'hint2_cost', 'hint3', 'hint3_cost'],
        ['The Shawshank Redemption', 'The Shawshank Redemption', 'movie', '1994', 'medium', 100, 3, 'draft', 'Tim Robbins', 5, 'Morgan Freeman', 10, 'Directed by Frank Darabont', 15],
        ['Breaking Bad', 'Breaking Bad', 'tv_show', '2008~2013', 'hard', 125, 3, 'draft', 'Bryan Cranston', 5, 'Aaron Paul', 10, 'Created by Vince Gilligan', 15],
        ['Inception', 'Inception', 'movie', '2010', 'hard', 120, 3, 'live', 'Leonardo DiCaprio', 5, 'Directed by Christopher Nolan', 10, 'Dream within a dream', 15],
        ['Friends', 'Friends', 'tv_show', '1994~2004', 'medium', 100, 3, 'draft', 'Jennifer Aniston', 5, 'Courteney Cox', 10, 'Matthew Perry', 15],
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border-2 border-gray-200 rounded-3xl shadow-2xl shadow-gray-900/20">
        <div className="sticky top-0 z-10 bg-white backdrop-blur-sm border-b-2 border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-700 via-green-600 to-green-700 bg-clip-text text-transparent">
              📤 Import Puzzles
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              disabled={importing}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Instructions */}
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
              <span className="text-xl">📋</span>
              File Format Instructions
            </h3>
            <p className="text-gray-600 text-sm mb-3">
              Your CSV or Excel file should include the following columns:
            </p>
            <ul className="text-gray-700 text-sm space-y-1.5 list-disc list-inside">
              <li><strong className="text-gray-800">title</strong> (required): The display title of the puzzle</li>
              <li><strong className="text-gray-800">solution</strong> (required): The actual answer</li>
              <li><strong className="text-gray-800">puzzle_type</strong> (optional): movie or tv_show (default: movie)</li>
              <li><strong className="text-gray-800">puzzle_year</strong> (optional): Year or year range - stored exactly as provided. Valid formats: "1980" (single year) or "1980~1998" (year range with ~). Default: current year</li>
              <li><strong className="text-gray-800">difficulty</strong> (optional): easy, medium, or hard</li>
              <li><strong className="text-gray-800">starting_points</strong> (optional): Starting points (default: 100)</li>
              <li><strong className="text-gray-800">hint_allowance</strong> (optional): Number of hints (default: 3)</li>
              <li><strong className="text-gray-800">status</strong> (optional): draft, scheduled, live, or archived (default: draft)</li>
              <li><strong className="text-gray-800">hint1, hint2, hint3</strong> (optional): Hint text</li>
              <li><strong className="text-gray-800">hint1_cost, hint2_cost, hint3_cost</strong> (optional): Cost for each hint</li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={() => downloadTemplate('csv')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-gray-400 rounded-xl text-gray-800 font-semibold transition-all duration-200 text-sm shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                Download CSV Template
              </button>
              <button
                onClick={() => downloadTemplate('xlsx')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 border-2 border-green-700 rounded-xl text-white font-semibold transition-all duration-200 text-sm shadow-lg shadow-green-700/30"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                Download Excel Template
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <label className="block text-gray-800 font-semibold text-sm flex items-center gap-2">
              <span className="text-base">📁</span>
              Upload CSV or Excel File
            </label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              disabled={importing}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 rounded-xl text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-800 file:font-semibold hover:file:bg-gray-200 transition-all duration-200"
            />
            <p className="text-gray-500 text-xs">Supported formats: CSV (.csv), Excel (.xlsx, .xls)</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div className="text-red-800 text-sm flex-1">{error}</div>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 flex items-start gap-3">
              <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div className="text-green-800 text-sm flex-1">{success}</div>
            </div>
          )}

          {/* Preview */}
          {previewData && previewData.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <span className="text-xl">👁️</span>
                Preview ({previewData.length} puzzle{previewData.length !== 1 ? 's' : ''})
              </h3>
              <div className="max-h-96 overflow-auto bg-gray-50 border-2 border-gray-200 rounded-2xl">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white border-b-2 border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-700 font-semibold">#</th>
                      <th className="px-4 py-3 text-left text-gray-700 font-semibold">Title</th>
                      <th className="px-4 py-3 text-left text-gray-700 font-semibold">Solution</th>
                      <th className="px-4 py-3 text-left text-gray-700 font-semibold">Type</th>
                      <th className="px-4 py-3 text-left text-gray-700 font-semibold">Hints</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((puzzle, index) => (
                      <tr key={index} className="border-b border-gray-200 hover:bg-white transition-colors">
                        <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                        <td className="px-4 py-3 text-gray-800 font-medium">{puzzle.title || <span className="text-red-600 font-semibold">Missing</span>}</td>
                        <td className="px-4 py-3 text-gray-800">{puzzle.solution || <span className="text-red-600 font-semibold">Missing</span>}</td>
                        <td className="px-4 py-3 text-gray-600">{puzzle.puzzle_type}</td>
                        <td className="px-4 py-3 text-gray-600">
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
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-gray-200">
            <button
              onClick={handleClose}
              disabled={importing}
              className="px-6 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!previewData || previewData.length === 0 || importing}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-green-700/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {importing ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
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

