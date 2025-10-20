# Puzzle Import Guide

## Overview
The Cast Party admin panel now supports bulk importing of puzzles via CSV and Excel files. This feature allows you to quickly add multiple puzzles and their hints at once.

## Supported Formats
- **CSV** (.csv) - Comma-separated values
- **Excel** (.xlsx, .xls) - Microsoft Excel spreadsheet

## File Format

### Required Columns
- **title**: The display title of the puzzle (e.g., "Classic Mystery Thriller")
- **solution**: The actual answer players need to guess (e.g., "The Shawshank Redemption")

### Optional Columns
- **puzzle_type**: Type of puzzle - `movie` or `tv_show` (default: `movie`)
- **difficulty**: Difficulty level - `easy`, `medium`, or `hard` (default: `medium`)
- **starting_points**: Starting points for the puzzle (default: `100`)
- **hint_allowance**: Maximum number of hints allowed (default: `3`)
- **status**: Publication status - `draft`, `scheduled`, `live`, or `archived` (default: `draft`)
- **hint1**: First hint text
- **hint1_cost**: Cost in points for the first hint (default: `5`)
- **hint2**: Second hint text
- **hint2_cost**: Cost in points for the second hint (default: `10`)
- **hint3**: Third hint text
- **hint3_cost**: Cost in points for the third hint (default: `15`)

## Sample Formats

### CSV Example
```csv
title,solution,puzzle_type,difficulty,starting_points,hint_allowance,status,hint1,hint1_cost,hint2,hint2_cost,hint3,hint3_cost
"The Shawshank Redemption","The Shawshank Redemption",movie,medium,100,3,draft,"Tim Robbins",5,"Morgan Freeman",10,"Directed by Frank Darabont",15
"Breaking Bad","Breaking Bad",tv_show,hard,125,3,draft,"Bryan Cranston",5,"Aaron Paul",10,"Created by Vince Gilligan",15
"Inception","Inception",movie,hard,120,3,live,"Leonardo DiCaprio",5,"Directed by Christopher Nolan",10,"Cobb is the main character",15
```

### Excel Example
Excel files should have the same column structure as CSV, with the header row in the first row and data in subsequent rows. The advantage of Excel is that you don't need to worry about escaping commas or quotes.

## How to Use

1. Navigate to the Admin Panel → Puzzles page
2. Click the "Import from CSV/Excel" button
3. Download a template file (CSV or Excel format) to get started (optional)
4. Prepare your file following the format above
5. Click "Choose File" and select your CSV or Excel file
6. Preview the data to ensure it's parsed correctly
7. Click "Import X Puzzles" to complete the import

## Important Notes

### Data Validation
- **Title and Solution are required** - rows without these will be skipped
- Numeric fields (points, costs) will default to standard values if invalid
- Invalid status values will default to "draft"

### Hints
- You can include 0-3 hints per puzzle
- Hints must have text (`hint1`, `hint2`, `hint3`)
- Hint costs are optional and will default to 5, 10, and 15 respectively
- Hints will be numbered automatically (sequence 1, 2, 3)

### Formatting Tips

**For CSV files:**
- Use quotes around text that contains commas (e.g., "Directed by Nolan, Christopher")
- Ensure your file is saved as UTF-8 to support special characters
- Keep one header row at the top
- Each subsequent row represents one puzzle

**For Excel files:**
- First row should contain column headers
- Each subsequent row represents one puzzle
- No need to escape commas or quotes
- Save as .xlsx or .xls format

### Error Handling
- The import will continue even if some rows fail
- You'll see a summary showing successful and failed imports
- Failed rows will include error messages to help you fix the data

## Troubleshooting

### Common Issues

**"Missing title or solution"**
- Make sure both the `title` and `solution` columns have values
- Check for empty rows in your CSV

**"Error parsing file"**
- Ensure your file is saved as CSV (.csv) or Excel (.xlsx, .xls) format
- For CSV: Check for mismatched quotes or commas
- Verify the header row matches the expected column names
- For Excel: Make sure the file isn't corrupted and opens in Excel/Sheets

**"Error importing puzzles"**
- Check database permissions
- Ensure you're logged in as an admin
- Verify the data types match (numbers for points, valid status values, etc.)

## Best Practices

1. **Start Small**: Test with 2-3 puzzles first before importing large batches
2. **Use the Template**: Download the template (CSV or Excel) for a perfect starting point
3. **Choose Your Format**: Use Excel if your data contains lots of commas or special characters
4. **Preview First**: Always check the preview before clicking import
5. **Backup Data**: Keep your source file as a backup
6. **Draft Status**: Import as "draft" first, then publish after review

## Support

If you encounter any issues with the import feature, please check:
- File format is supported (CSV, XLSX, or XLS)
- Required fields (title and solution) are present
- Data types are correct
- You have admin permissions

### Excel-Specific Issues
- If Excel file won't parse, try saving it as a newer .xlsx format
- Ensure there are no merged cells in your data
- Check that formulas are calculated (copy/paste values if needed)

For technical support, contact your system administrator.

