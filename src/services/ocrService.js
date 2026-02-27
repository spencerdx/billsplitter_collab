const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

/**
 * Extracts items and prices from a receipt image using Claude's vision API
 * @param {string} imageBase64 - Base64 encoded image data (without data URL prefix)
 * @param {string} mediaType - Image MIME type (e.g., 'image/jpeg', 'image/png')
 * @returns {Promise<{items: Array<{name: string, price: number, quantity: number}>, total: number | null}>}
 */
export const extractItemsFromReceipt = async (imageBase64, mediaType) => {
  if (!API_KEY) {
    throw new Error('VITE_ANTHROPIC_API_KEY is not configured. Please add it to your .env file.');
  }

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Analyze this receipt/bill image and extract all line items with their prices.

Return ONLY a JSON object in this exact format, with no other text:
{
  "items": [
    {"name": "Item name", "price": 12.99, "quantity": 1}
  ],
  "total": 45.99
}

Rules:
- Extract the item name as it appears on the receipt
- Price should be the total for that line item (after any quantity multiplication)
- Quantity defaults to 1 unless clearly specified
- Total should be the bill total if visible, otherwise null
- Prices should be numbers, not strings
- If you cannot read an item clearly, skip it
- Do not include tax, tips, or service charges as separate items
- Currency symbols should be removed from prices`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API request failed: ${response.status}`);
  }

  const data = await response.json();
  const content = data.content[0]?.text;

  if (!content) {
    throw new Error('No response from vision API');
  }

  // Parse the JSON response
  try {
    // Handle case where response might have markdown code blocks
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate structure
    if (!Array.isArray(parsed.items)) {
      throw new Error('Invalid response structure: items must be an array');
    }

    // Clean and validate items
    const items = parsed.items
      .filter(item => item.name && typeof item.price === 'number')
      .map(item => ({
        name: String(item.name).trim(),
        price: Math.round(item.price * 100) / 100, // Round to 2 decimal places
        quantity: parseInt(item.quantity) || 1,
      }));

    return {
      items,
      total: typeof parsed.total === 'number' ? Math.round(parsed.total * 100) / 100 : null,
    };
  } catch (parseError) {
    console.error('Failed to parse OCR response:', content);
    throw new Error('Failed to parse receipt data. Please try again with a clearer image.');
  }
};

/**
 * Converts a File object to base64 string
 * @param {File} file - Image file
 * @returns {Promise<{base64: string, mediaType: string}>}
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve({
        base64,
        mediaType: file.type,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Compresses an image file to reduce size before sending to API
 * @param {File} file - Original image file
 * @param {number} maxWidth - Maximum width in pixels
 * @param {number} quality - JPEG quality (0-1)
 * @returns {Promise<{base64: string, mediaType: string}>}
 */
export const compressImage = (file, maxWidth = 1200, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      let { width, height } = img;
      
      // Scale down if too large
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to base64
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = dataUrl.split(',')[1];
      
      resolve({
        base64,
        mediaType: 'image/jpeg',
      });
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

