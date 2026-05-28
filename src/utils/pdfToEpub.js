import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

/**
 * Extracts text from a PDF file and builds a valid EPUB.
 * @param {File} file - The PDF file to convert
 * @param {function} onProgress - Progress callback (0-100)
 * @returns {Promise<Blob>} The EPUB as a Blob
 */
export async function convertPdfToEpub(file, onProgress = () => {}) {
  // 1. Load the PDF
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const totalPages = pdf.numPages;

  // 2. Extract text from every page
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map(item => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (pageText.length > 0) {
      pages.push(pageText);
    }
    onProgress(Math.round((i / totalPages) * 60)); // 0-60% for extraction
  }

  // 3. Group pages into chapters (every ~10 pages or by detected headings)
  const chapters = groupIntoChapters(pages);
  onProgress(70);

  // 4. Build the EPUB
  const bookTitle = file.name.replace(/\.pdf$/i, '');
  const epub = buildEpub(bookTitle, chapters);
  onProgress(90);

  const blob = await epub.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
  onProgress(100);
  
  return blob;
}

/**
 * Download the converted EPUB
 */
export async function downloadAsEpub(file, onProgress = () => {}) {
  const blob = await convertPdfToEpub(file, onProgress);
  const epubName = file.name.replace(/\.pdf$/i, '.epub');
  saveAs(blob, epubName);
  return blob;
}

/**
 * Group pages into logical chapters
 */
function groupIntoChapters(pages) {
  const PAGES_PER_CHAPTER = 8;
  const chapters = [];
  
  for (let i = 0; i < pages.length; i += PAGES_PER_CHAPTER) {
    const chapterPages = pages.slice(i, i + PAGES_PER_CHAPTER);
    const chapterNum = Math.floor(i / PAGES_PER_CHAPTER) + 1;
    chapters.push({
      title: `Chapter ${chapterNum}`,
      content: chapterPages.join('\n\n')
    });
  }
  
  return chapters.length > 0 ? chapters : [{ title: 'Chapter 1', content: 'No readable text found in this PDF.' }];
}

/**
 * Build a valid EPUB 3 archive
 */
function buildEpub(title, chapters) {
  const zip = new JSZip();
  const uuid = 'urn:uuid:' + crypto.randomUUID();

  // 1. mimetype (must be first and uncompressed)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // 2. META-INF/container.xml
  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

  // 3. Stylesheet
  zip.file('OEBPS/style.css', `
body {
  font-family: Georgia, 'Times New Roman', serif;
  line-height: 1.8;
  margin: 2em 1.5em;
  color: #2c1e16;
  background: #fffdf8;
}
h1, h2, h3 {
  font-family: 'Palatino Linotype', Palatino, serif;
  color: #1a1210;
  margin-top: 2em;
  margin-bottom: 0.5em;
}
h1 { font-size: 1.8em; text-align: center; }
p {
  text-align: justify;
  text-indent: 1.5em;
  margin: 0.4em 0;
}
p:first-of-type { text-indent: 0; }
`);

  // 4. Chapter XHTML files
  chapters.forEach((chapter, i) => {
    const paragraphs = chapter.content
      .split(/\n\n+/)
      .map(p => `    <p>${escapeXml(p.trim())}</p>`)
      .join('\n');

    zip.file(`OEBPS/chapter-${i + 1}.xhtml`, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${escapeXml(chapter.title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <h1>${escapeXml(chapter.title)}</h1>
${paragraphs}
</body>
</html>`);
  });

  // 5. content.opf (package document)
  const manifestItems = chapters.map((_, i) => 
    `    <item id="chapter-${i + 1}" href="chapter-${i + 1}.xhtml" media-type="application/xhtml+xml"/>`
  ).join('\n');

  const spineItems = chapters.map((_, i) => 
    `    <itemref idref="chapter-${i + 1}"/>`
  ).join('\n');

  zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="BookId">${uuid}</dc:identifier>
    <dc:title>${escapeXml(title)}</dc:title>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().split('.')[0]}Z</meta>
  </metadata>
  <manifest>
    <item id="style" href="style.css" media-type="text/css"/>
    <item id="toc" href="toc.xhtml" media-type="application/xhtml+xml" properties="nav"/>
${manifestItems}
  </manifest>
  <spine>
${spineItems}
  </spine>
</package>`);

  // 6. Navigation document (EPUB 3 toc)
  const tocLinks = chapters.map((ch, i) => 
    `      <li><a href="chapter-${i + 1}.xhtml">${escapeXml(ch.title)}</a></li>`
  ).join('\n');

  zip.file('OEBPS/toc.xhtml', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <nav epub:type="toc">
    <h1>Table of Contents</h1>
    <ol>
${tocLinks}
    </ol>
  </nav>
</body>
</html>`);

  return zip;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
