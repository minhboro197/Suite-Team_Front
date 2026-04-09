export const getFileCategory = (filename) => {
  if (!filename || !filename.includes('.')) {
    return 'unknown';
  }

  const extension = filename.split('.').pop().toLowerCase();

  // Dictionary for instant category lookups
  const categoryMap = {
    // Images
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', 
    svg: 'image', webp: 'image', ico: 'image', bmp: 'image',

    // Documents
    pdf: 'document', doc: 'document', docx: 'document', txt: 'document', 
    rtf: 'document', xls: 'document', xlsx: 'document', ppt: 'document', 
    pptx: 'document', csv: 'document',

    // Compressed / Archives
    zip: 'compressed', rar: 'compressed', '7z': 'compressed', 
    tar: 'compressed', gz: 'compressed',

    // Video
    mp4: 'video', avi: 'video', mkv: 'video', mov: 'video', 
    wmv: 'video', flv: 'video', webm: 'video',

    // Audio
    mp3: 'audio', wav: 'audio', ogg: 'audio', flac: 'audio', aac: 'audio',

    // Code / Scripts
    js: 'code', jsx: 'code', ts: 'code', tsx: 'code', html: 'code', 
    css: 'code', json: 'code', py: 'code', java: 'code', xml: 'code'
  };

  // Return the mapped category, or 'other' if the extension isn't in the list
  return categoryMap[extension] || 'other';
};