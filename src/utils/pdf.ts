import { jsPDF } from 'jspdf'

export function downloadResumeAsPdf(text: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 56
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const maxWidth = pageWidth - margin * 2

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  const lineHeight = 16

  let y = margin
  const lines = text.split('\n')

  for (const line of lines) {
    if (line.trim() === '') {
      y += lineHeight
      continue
    }

    const wrappedLines = doc.splitTextToSize(line, maxWidth)

    for (const wrapped of wrappedLines) {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage()
        y = margin
      }
      doc.text(wrapped, margin, y)
      y += lineHeight
    }

    y += 5
  }

  const date = new Date()
  const dateStr = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
  doc.save(`tailored-resume-${dateStr}.pdf`)
}