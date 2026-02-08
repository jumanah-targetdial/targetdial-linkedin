// Image branding utility - adds "Target Dial" watermark to images

export async function addBrandingToImage(imageUrl: string): Promise<string> {
  // Create a canvas to overlay the branding
  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the original image
      ctx.drawImage(img, 0, 0);

      // Add branding text
      const fontSize = Math.max(24, img.width * 0.035); // Responsive font size
      ctx.font = `600 ${fontSize}px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';

      // Text position (bottom right with padding)
      const padding = img.width * 0.03;
      const x = img.width - padding;
      const y = img.height - padding;

      // Add shadow for visibility
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      // Draw white text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillText('Target Dial', x, y);

      // Convert to data URL
      const brandedImageUrl = canvas.toDataURL('image/png', 0.95);
      resolve(brandedImageUrl);
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = URL.createObjectURL(blob);
  });
}

// Server-side version using sharp (if available)
export async function addBrandingToImageServer(imageUrl: string): Promise<Buffer> {
  // This would use sharp or canvas on the server
  // For now, we'll do it client-side
  throw new Error('Server-side branding not implemented');
}
