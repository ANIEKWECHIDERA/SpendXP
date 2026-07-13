param(
    [string]$WorkbookPath = 'C:\Users\Chidera Aniekwe\Downloads\Final_Improved_Zonal_Lookup.xlsx'
)

$ErrorActionPreference = 'Stop'

function Release-ComObject {
    param([object]$ComObject)

    if ($null -ne $ComObject) {
        [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($ComObject)
    }
}

function Remove-WorkbookName {
    param(
        [object]$Workbook,
        [string]$Name
    )

    try {
        $Workbook.Names.Item($Name).Delete() | Out-Null
    } catch {
    }
}

function Ensure-Sheet {
    param(
        [object]$Workbook,
        [string]$Name,
        [switch]$Recreate
    )

    $sheet = $null

    foreach ($candidate in $Workbook.Worksheets) {
        if ($candidate.Name -eq $Name) {
            $sheet = $candidate
            break
        }
    }

    if ($Recreate -and $null -ne $sheet) {
        $sheet.Delete()
        Release-ComObject $sheet
        $sheet = $null
    }

    if ($null -eq $sheet) {
        $sheet = $Workbook.Worksheets.Add()
        $sheet.Name = $Name
    }

    return $sheet
}

function Set-ListValidation {
    param(
        [object]$Range,
        [string]$Formula,
        [string]$ErrorTitle,
        [string]$ErrorMessage,
        [string]$InputTitle,
        [string]$InputMessage
    )

    try {
        $Range.Validation.Delete()
    } catch {
    }

    $Range.Validation.Add(3, 1, 1, $Formula) | Out-Null
    try { $Range.Validation.InCellDropdown = $true } catch {}
    try { $Range.Validation.ShowInput = $true } catch {}
    try { $Range.Validation.ShowError = $true } catch {}
    try { $Range.Validation.InputTitle = $InputTitle } catch {}
    try { $Range.Validation.InputMessage = $InputMessage } catch {}
    try { $Range.Validation.ErrorTitle = $ErrorTitle } catch {}
    try { $Range.Validation.ErrorMessage = $ErrorMessage } catch {}
}

function Add-CardBorder {
    param([object]$Range)

    $Range.Borders.LineStyle = 1
    $Range.Borders.Weight = 2
    $Range.Interior.Color = 16777215
}

if (-not (Test-Path -LiteralPath $WorkbookPath)) {
    throw "Workbook not found: $WorkbookPath"
}

$backupPath = Join-Path (Split-Path -Parent $WorkbookPath) (
    '{0}_backup_{1}{2}' -f
        [System.IO.Path]::GetFileNameWithoutExtension($WorkbookPath),
        (Get-Date -Format 'yyyyMMdd-HHmmss'),
        [System.IO.Path]::GetExtension($WorkbookPath)
)

Copy-Item -LiteralPath $WorkbookPath -Destination $backupPath -Force

$excel = $null
$workbook = $null
$dataSheet = $null
$lookupSheet = $null
$listsSheet = $null
$readmeSheet = $null
$dashboardSheet = $null

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    $excel.ScreenUpdating = $false
    $excel.EnableEvents = $false
    $workbook = $excel.Workbooks.Open($WorkbookPath)

    Write-Output 'Opened workbook'

    $dataSheet = $workbook.Worksheets.Item('Data')
    $lookupSheet = $workbook.Worksheets.Item('Lookup')
    $listsSheet = $workbook.Worksheets.Item('Lists')
    $readmeSheet = $workbook.Worksheets.Item('README')
    $dashboardSheet = Ensure-Sheet -Workbook $workbook -Name 'Dashboard' -Recreate

    $lastDataRow = $dataSheet.Cells($dataSheet.Rows.Count, 1).End(-4162).Row
    Write-Output "Detected data rows through $lastDataRow"

    $listsSheet.Range('D:G').Clear()
    $listsSheet.Range('D1').Formula2 = "=SORT(UNIQUE(FILTER(Data!`$C`$2:`$C`$$lastDataRow,Data!`$B`$2:`$B`$$lastDataRow=Lookup!`$B`$2,"""")))"
    $listsSheet.Range('E1').Value2 = 'Lookup helper branch list'
    $listsSheet.Range('D:G').EntireColumn.Hidden = $true

    Remove-WorkbookName -Workbook $workbook -Name 'LookupBranches'
    Remove-WorkbookName -Workbook $workbook -Name 'DashboardZones'
    Remove-WorkbookName -Workbook $workbook -Name 'DashboardGrades'
    Remove-WorkbookName -Workbook $workbook -Name 'DashboardGenders'
    Remove-WorkbookName -Workbook $workbook -Name 'DashboardBranches'

    $workbook.Names.Add('LookupBranches', '=Lists!$D$1#') | Out-Null

    $lookupSheet.Range('B5').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(Data!`$C`$2:`$C`$$lastDataRow=B3)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$E`$2:`$E`$$lastDataRow,""Not found"")"
    $lookupSheet.Range('B6').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(Data!`$C`$2:`$C`$$lastDataRow=B3)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$F`$2:`$F`$$lastDataRow,""Not found"")"
    $lookupSheet.Range('B7').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(Data!`$C`$2:`$C`$$lastDataRow=B3)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$H`$2:`$H`$$lastDataRow,""Not found"")"
    $lookupSheet.Range('B10').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$E`$2:`$E`$$lastDataRow,""Not found"")"
    $lookupSheet.Range('B11').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$F`$2:`$F`$$lastDataRow,""Not found"")"
    $lookupSheet.Range('B12').Formula2 = "=XLOOKUP(1,(Data!`$B`$2:`$B`$$lastDataRow=B2)*(ISNUMBER(SEARCH(""ZONAL HEAD"",Data!`$G`$2:`$G`$$lastDataRow))),Data!`$H`$2:`$H`$$lastDataRow,""Not found"")"

    Set-ListValidation -Range $lookupSheet.Range('B2') -Formula '=Lists!$A$1:$A$74' -ErrorTitle 'Invalid Zone' -ErrorMessage 'Pick a valid zone from the dropdown list.' -InputTitle 'Zone' -InputMessage 'Select the zone first.'
    Set-ListValidation -Range $lookupSheet.Range('B3') -Formula '=LookupBranches' -ErrorTitle 'Invalid Branch' -ErrorMessage 'Only branches that belong to the selected zone are allowed.' -InputTitle 'Branch' -InputMessage 'The branch list updates from the selected zone.'

    $lookupSheet.Range('A4').Value2 = 'Alert'
    $lookupSheet.Range('B4').Formula2 = "=IF(OR(B2="""",B3=""""),"""",IF(COUNTIFS(Data!`$B`$2:`$B`$$lastDataRow,B2,Data!`$C`$2:`$C`$$lastDataRow,B3)=0,""Selected branch is not in the chosen zone."",""""))"
    $lookupSheet.Range('A4:B4').Interior.Color = 13421823
    $lookupSheet.Range('A4:B4').Font.Bold = $true
    $lookupSheet.Range('A4:B4').Borders.LineStyle = 1
    Write-Output 'Updated lookup sheet'

    $dashboardSheet.Cells.Clear()
    $dashboardSheet.Range('A1:H1').Merge()
    $dashboardSheet.Range('A1').Value2 = 'SpendXP Staff Dashboard'
    $dashboardSheet.Range('A1').Font.Size = 18
    $dashboardSheet.Range('A1').Font.Bold = $true
    $dashboardSheet.Range('A1').Font.Color = 16777215
    $dashboardSheet.Range('A1').Interior.Color = 7880180
    $dashboardSheet.Range('A1').HorizontalAlignment = -4108
    $dashboardSheet.Range('A1').VerticalAlignment = -4108
    $dashboardSheet.Range('A1:H1').RowHeight = 28

    $dashboardSheet.Range('A3').Value2 = 'Zone'
    $dashboardSheet.Range('C3').Value2 = 'Branch'
    $dashboardSheet.Range('E3').Value2 = 'Grade'
    $dashboardSheet.Range('G3').Value2 = 'Gender'
    $dashboardSheet.Range('A3:H3').Font.Bold = $true
    $dashboardSheet.Range('A3:H3').Interior.Color = 15132390

    $dashboardSheet.Range('I1').Formula2 = "=VSTACK(""All Zones"",SORT(UNIQUE(Data!`$B`$2:`$B`$$lastDataRow)))"
    $dashboardSheet.Range('K1').Formula2 = "=VSTACK(""All Grades"",SORT(UNIQUE(Data!`$F`$2:`$F`$$lastDataRow)))"
    $dashboardSheet.Range('L1').Formula2 = "=VSTACK(""All Genders"",SORT(UNIQUE(Data!`$H`$2:`$H`$$lastDataRow)))"
    $dashboardSheet.Range('M1').Formula2 = "=VSTACK(""All Branches"",SORT(UNIQUE(FILTER(Data!`$C`$2:`$C`$$lastDataRow,IF(`$B`$3=""All Zones"",Data!`$C`$2:`$C`$$lastDataRow<>"""",Data!`$B`$2:`$B`$$lastDataRow=`$B`$3),""""))))"

    $workbook.Names.Add('DashboardZones', '=Dashboard!$I$1#') | Out-Null
    $workbook.Names.Add('DashboardGrades', '=Dashboard!$K$1#') | Out-Null
    $workbook.Names.Add('DashboardGenders', '=Dashboard!$L$1#') | Out-Null
    $workbook.Names.Add('DashboardBranches', '=Dashboard!$M$1#') | Out-Null

    $dashboardSheet.Range('B3').Value2 = 'All Zones'
    $dashboardSheet.Range('D3').Value2 = 'All Branches'
    $dashboardSheet.Range('F3').Value2 = 'All Grades'
    $dashboardSheet.Range('H3').Value2 = 'All Genders'

    Set-ListValidation -Range $dashboardSheet.Range('B3') -Formula '=DashboardZones' -ErrorTitle 'Invalid Zone' -ErrorMessage 'Select a valid zone from the filter list.' -InputTitle 'Zone Filter' -InputMessage 'Use All Zones or pick one zone.'
    Set-ListValidation -Range $dashboardSheet.Range('D3') -Formula '=DashboardBranches' -ErrorTitle 'Invalid Branch' -ErrorMessage 'Only branches from the selected zone are allowed here.' -InputTitle 'Branch Filter' -InputMessage 'Branch options update automatically from the selected zone.'
    Set-ListValidation -Range $dashboardSheet.Range('F3') -Formula '=DashboardGrades' -ErrorTitle 'Invalid Grade' -ErrorMessage 'Select a valid grade from the filter list.' -InputTitle 'Grade Filter' -InputMessage 'Use All Grades or narrow to one grade.'
    Set-ListValidation -Range $dashboardSheet.Range('H3') -Formula '=DashboardGenders' -ErrorTitle 'Invalid Gender' -ErrorMessage 'Select a valid gender from the filter list.' -InputTitle 'Gender Filter' -InputMessage 'Use All Genders or narrow to one gender.'

    $dashboardSheet.Range('A5:H5').Merge()
    $dashboardSheet.Range('A5').Formula2 = "=IF(AND(`$B`$3<>""All Zones"",`$D`$3<>""All Branches"",COUNTIFS(Data!`$B`$2:`$B`$$lastDataRow,`$B`$3,Data!`$C`$2:`$C`$$lastDataRow,`$D`$3)=0),""Alert: selected branch is not in the chosen zone."",IF(`$B`$8=0,""Alert: no records match the current filters."",""""))"
    $dashboardSheet.Range('A5').Font.Bold = $true
    $dashboardSheet.Range('A5').Font.Color = 11250603
    $dashboardSheet.Range('A5').Interior.Color = 16772078
    $dashboardSheet.Range('A5:H5').Borders.LineStyle = 1

    foreach ($rangeAddress in @('A7:B8','C7:D8','E7:F8','G7:H8','A10:B11','C10:D11')) {
        try { $dashboardSheet.Range($rangeAddress).UnMerge() } catch {}
    }

    $dashboardSheet.Range('A7').Value2 = 'Total Staff'
    $dashboardSheet.Range('C7').Value2 = 'Male'
    $dashboardSheet.Range('E7').Value2 = 'Female'
    $dashboardSheet.Range('G7').Value2 = 'Branches'
    $dashboardSheet.Range('A10').Value2 = 'Zones'
    $dashboardSheet.Range('C10').Value2 = 'Grades'

    foreach ($cell in @('A7','C7','E7','G7','A10','C10')) {
        $dashboardSheet.Range($cell).Font.Bold = $true
        $dashboardSheet.Range($cell).Font.Size = 11
        $dashboardSheet.Range($cell).HorizontalAlignment = -4108
        $dashboardSheet.Range($cell).VerticalAlignment = -4108
    }

    $dashboardSheet.Range('B8').Formula2 = "=COUNTIFS(Data!`$B`$2:`$B`$$lastDataRow,IF(`$B`$3=""All Zones"",""<>"",`$B`$3),Data!`$C`$2:`$C`$$lastDataRow,IF(`$D`$3=""All Branches"",""<>"",`$D`$3),Data!`$F`$2:`$F`$$lastDataRow,IF(`$F`$3=""All Grades"",""<>"",`$F`$3),Data!`$H`$2:`$H`$$lastDataRow,IF(`$H`$3=""All Genders"",""<>"",`$H`$3))"
    $dashboardSheet.Range('D8').Formula2 = "=`$Y`$2"
    $dashboardSheet.Range('F8').Formula2 = "=`$Y`$3"
    $dashboardSheet.Range('H8').Formula2 = "=IFERROR(COUNTA(UNIQUE(FILTER(Data!`$C`$2:`$C`$$lastDataRow,(Data!`$B`$2:`$B`$$lastDataRow=IF(`$B`$3=""All Zones"",Data!`$B`$2:`$B`$$lastDataRow,`$B`$3))*(Data!`$C`$2:`$C`$$lastDataRow=IF(`$D`$3=""All Branches"",Data!`$C`$2:`$C`$$lastDataRow,`$D`$3))*(Data!`$F`$2:`$F`$$lastDataRow=IF(`$F`$3=""All Grades"",Data!`$F`$2:`$F`$$lastDataRow,`$F`$3))*(Data!`$H`$2:`$H`$$lastDataRow=IF(`$H`$3=""All Genders"",Data!`$H`$2:`$H`$$lastDataRow,`$H`$3))))),0)"
    $dashboardSheet.Range('B11').Formula2 = "=COUNTIF(`$W`$2:`$W`$90,"">0"")"
    $dashboardSheet.Range('D11').Formula2 = "=COUNTIF(`$T`$2:`$T`$20,"">0"")"

    foreach ($cell in @('B8','D8','F8','H8','B11','D11')) {
        $dashboardSheet.Range($cell).Font.Bold = $true
        $dashboardSheet.Range($cell).Font.Size = 16
        $dashboardSheet.Range($cell).HorizontalAlignment = -4108
        $dashboardSheet.Range($cell).VerticalAlignment = -4108
    }

    Add-CardBorder $dashboardSheet.Range('A7:B8')
    Add-CardBorder $dashboardSheet.Range('C7:D8')
    Add-CardBorder $dashboardSheet.Range('E7:F8')
    Add-CardBorder $dashboardSheet.Range('G7:H8')
    Add-CardBorder $dashboardSheet.Range('A10:B11')
    Add-CardBorder $dashboardSheet.Range('C10:D11')

    $dashboardSheet.Range('X1').Value2 = 'Gender'
    $dashboardSheet.Range('Y1').Value2 = 'Count'
    $dashboardSheet.Range('X2').Value2 = 'Male'
    $dashboardSheet.Range('X3').Value2 = 'Female'
    $dashboardSheet.Range('Y2').Formula2 = "=COUNTIFS(Data!`$H`$2:`$H`$$lastDataRow,`$X2,Data!`$B`$2:`$B`$$lastDataRow,IF(`$B`$3=""All Zones"",""<>"",`$B`$3),Data!`$C`$2:`$C`$$lastDataRow,IF(`$D`$3=""All Branches"",""<>"",`$D`$3),Data!`$F`$2:`$F`$$lastDataRow,IF(`$F`$3=""All Grades"",""<>"",`$F`$3),Data!`$H`$2:`$H`$$lastDataRow,IF(`$H`$3=""All Genders"",`$X2,`$H`$3))"
    $dashboardSheet.Range('Y3').Formula2 = "=COUNTIFS(Data!`$H`$2:`$H`$$lastDataRow,`$X3,Data!`$B`$2:`$B`$$lastDataRow,IF(`$B`$3=""All Zones"",""<>"",`$B`$3),Data!`$C`$2:`$C`$$lastDataRow,IF(`$D`$3=""All Branches"",""<>"",`$D`$3),Data!`$F`$2:`$F`$$lastDataRow,IF(`$F`$3=""All Grades"",""<>"",`$F`$3),Data!`$H`$2:`$H`$$lastDataRow,IF(`$H`$3=""All Genders"",`$X3,`$H`$3))"

    $dashboardSheet.Range('S1').Value2 = 'Grade'
    $dashboardSheet.Range('T1').Value2 = 'Count'
    $dashboardSheet.Range('S2').Formula2 = "=DROP(`$K`$1#,1)"
    $dashboardSheet.Range('T2:T20').Formula2 = "=IF(S2="""","""",COUNTIFS(Data!`$F`$2:`$F`$$lastDataRow,S2,Data!`$B`$2:`$B`$$lastDataRow,IF(`$B`$3=""All Zones"",""<>"",`$B`$3),Data!`$C`$2:`$C`$$lastDataRow,IF(`$D`$3=""All Branches"",""<>"",`$D`$3),Data!`$F`$2:`$F`$$lastDataRow,IF(`$F`$3=""All Grades"",S2,`$F`$3),Data!`$H`$2:`$H`$$lastDataRow,IF(`$H`$3=""All Genders"",""<>"",`$H`$3)))"

    $dashboardSheet.Range('V1').Value2 = 'Zone'
    $dashboardSheet.Range('W1').Value2 = 'Count'
    $dashboardSheet.Range('V2').Formula2 = "=DROP(`$I`$1#,1)"
    $dashboardSheet.Range('W2:W90').Formula2 = "=IF(V2="""","""",COUNTIFS(Data!`$B`$2:`$B`$$lastDataRow,V2,Data!`$B`$2:`$B`$$lastDataRow,IF(`$B`$3=""All Zones"",V2,`$B`$3),Data!`$C`$2:`$C`$$lastDataRow,IF(`$D`$3=""All Branches"",""<>"",`$D`$3),Data!`$F`$2:`$F`$$lastDataRow,IF(`$F`$3=""All Grades"",""<>"",`$F`$3),Data!`$H`$2:`$H`$$lastDataRow,IF(`$H`$3=""All Genders"",""<>"",`$H`$3)))"

    $dashboardSheet.Range('Z1').Value2 = 'Zone chart helper'

    $dashboardSheet.Range('I:Z').EntireColumn.Hidden = $true
    Write-Output 'Built dashboard formulas'

    $chartObjects = $dashboardSheet.ChartObjects()

    while ($chartObjects.Count -gt 0) {
        $chartObjects.Item(1).Delete()
    }

    $genderChart = $chartObjects.Add(15, 235, 260, 220)
    $genderChart.Chart.ChartType = 5
    $genderChart.Chart.SetSourceData($dashboardSheet.Range('X1:Y3'))
    $genderChart.Chart.HasTitle = $true
    $genderChart.Chart.ChartTitle.Text = 'Male vs Female'
    $genderChart.Chart.Legend.Position = -4107

    $gradeChart = $chartObjects.Add(295, 235, 360, 220)
    $gradeChart.Chart.ChartType = 51
    $gradeChart.Chart.SetSourceData($dashboardSheet.Range('S1:T20'))
    $gradeChart.Chart.HasTitle = $true
    $gradeChart.Chart.ChartTitle.Text = 'Grade Distribution'
    $gradeChart.Chart.Legend.Delete()

    $zoneChart = $chartObjects.Add(15, 480, 640, 260)
    $zoneChart.Chart.ChartType = 57
    $zoneChart.Chart.SetSourceData($dashboardSheet.Range('V1:W75'))
    $zoneChart.Chart.HasTitle = $true
    $zoneChart.Chart.ChartTitle.Text = 'Zone Distribution'
    $zoneChart.Chart.Legend.Delete()
    Write-Output 'Created charts'

    $dashboardSheet.Columns('A:H').ColumnWidth = 15
    $dashboardSheet.Columns('B:B').ColumnWidth = 19
    $dashboardSheet.Columns('D:D').ColumnWidth = 22
    $dashboardSheet.Columns('F:F').ColumnWidth = 14
    $dashboardSheet.Columns('H:H').ColumnWidth = 16
    $dashboardSheet.Rows('3:11').RowHeight = 24
    $dashboardSheet.Activate() | Out-Null
    $dashboardSheet.Range('A1').Select() | Out-Null

    $readmeSheet.Range('A1:A8').Clear()
    $readmeSheet.Range('A1').Value2 = 'HOW TO USE'
    $readmeSheet.Range('A2').Value2 = '1. Use the Lookup sheet for zone and branch lookups.'
    $readmeSheet.Range('A3').Value2 = '2. Branch dropdowns now update from the selected zone.'
    $readmeSheet.Range('A4').Value2 = '3. Open the Dashboard sheet to filter by zone, branch, grade, and gender.'
    $readmeSheet.Range('A5').Value2 = '4. Validation alerts will stop invalid selections and warn when no records match.'
    Write-Output 'Updated README'

    $workbook.Save()
    $excel.Calculate()
    Write-Output 'Saved workbook'

    Write-Output "Workbook updated: $WorkbookPath"
    Write-Output "Backup created: $backupPath"
} finally {
    if ($null -ne $workbook) {
        $workbook.Close($true)
    }

    if ($null -ne $excel) {
        $excel.Quit()
    }

    Release-ComObject $dashboardSheet
    Release-ComObject $readmeSheet
    Release-ComObject $listsSheet
    Release-ComObject $lookupSheet
    Release-ComObject $dataSheet
    Release-ComObject $workbook
    Release-ComObject $excel

    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
