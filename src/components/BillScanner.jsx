import { useState, useRef } from 'react';
import { extractItemsFromReceipt, compressImage } from '../services/ocrService';

const BillScanner = ({ onItemsExtracted, onClose }) => {
  const [step, setStep] = useState('capture'); // 'capture' | 'preview' | 'processing' | 'review'
  const [imagePreview, setImagePreview] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Show preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview({ url: previewUrl, file });
    setStep('preview');
    setError(null);
  };

  const handleProcessImage = async () => {
    if (!imagePreview?.file) return;

    setStep('processing');
    setError(null);

    try {
      // Compress image before sending to API
      const { base64, mediaType } = await compressImage(imagePreview.file);
      
      // Extract items using OCR
      const data = await extractItemsFromReceipt(base64, mediaType);
      
      setExtractedData(data);
      // Select all items by default
      setSelectedItems(data.items.map((_, index) => index));
      setStep('review');
    } catch (err) {
      console.error('OCR Error:', err);
      setError(err.message || 'Failed to process image. Please try again.');
      setStep('preview');
    }
  };

  const handleRetake = () => {
    setImagePreview(null);
    setExtractedData(null);
    setSelectedItems([]);
    setStep('capture');
    setError(null);
  };

  const toggleItemSelection = (index) => {
    setSelectedItems(prev => 
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const handleConfirm = () => {
    if (!extractedData) return;

    const itemsToAdd = selectedItems.map(index => extractedData.items[index]);
    onItemsExtracted({
      items: itemsToAdd,
      total: extractedData.total,
    });
  };

  const selectAll = () => {
    if (extractedData) {
      setSelectedItems(extractedData.items.map((_, i) => i));
    }
  };

  const selectNone = () => {
    setSelectedItems([]);
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {step === 'capture' && '📸 Scan Receipt'}
            {step === 'preview' && '📸 Preview'}
            {step === 'processing' && '⏳ Processing...'}
            {step === 'review' && '✅ Review Items'}
          </h2>
          <button onClick={onClose} style={styles.closeButton}>✕</button>
        </div>

        {error && (
          <div style={styles.error}>
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Capture Step */}
        {step === 'capture' && (
          <div style={styles.captureSection}>
            <p style={styles.instructions}>
              Take a photo of your receipt or upload an existing image.
              Make sure the items and prices are clearly visible.
            </p>

            <div style={styles.buttonGroup}>
              <label style={styles.primaryButton}>
                📷 Take Photo
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  style={styles.hiddenInput}
                />
              </label>
              <label style={styles.secondaryButton}>
                📁 Upload Image
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={styles.hiddenInput}
                />
              </label>
            </div>

            <div style={styles.tips}>
              <h4 style={styles.tipsTitle}>Tips for best results:</h4>
              <ul style={styles.tipsList}>
                <li>Good lighting, no shadows</li>
                <li>Receipt should be flat</li>
                <li>All text should be in frame</li>
                <li>Avoid blurry images</li>
              </ul>
            </div>
          </div>
        )}

        {/* Preview Step */}
        {step === 'preview' && imagePreview && (
          <div style={styles.previewSection}>
            <div style={styles.imageContainer}>
              <img
                src={imagePreview.url}
                alt="Receipt preview"
                style={styles.previewImage}
              />
            </div>
            <div style={styles.buttonGroup}>
              <button onClick={handleRetake} style={styles.secondaryButton}>
                🔄 Retake
              </button>
              <button onClick={handleProcessImage} style={styles.primaryButton}>
                ✨ Extract Items
              </button>
            </div>
          </div>
        )}

        {/* Processing Step */}
        {step === 'processing' && (
          <div style={styles.processingSection}>
            <div style={styles.spinner}></div>
            <p style={styles.processingText}>
              Analyzing your receipt...
            </p>
            <p style={styles.processingSubtext}>
              This usually takes 3-5 seconds
            </p>
          </div>
        )}

        {/* Review Step */}
        {step === 'review' && extractedData && (
          <div style={styles.reviewSection}>
            <div style={styles.reviewHeader}>
              <p style={styles.reviewSubtitle}>
                Found {extractedData.items.length} items
                {extractedData.total && ` • Total: R${extractedData.total.toFixed(2)}`}
              </p>
              <div style={styles.selectActions}>
                <button onClick={selectAll} style={styles.linkButton}>Select All</button>
                <span style={styles.separator}>|</span>
                <button onClick={selectNone} style={styles.linkButton}>Select None</button>
              </div>
            </div>

            <div style={styles.itemsList}>
              {extractedData.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    ...styles.itemRow,
                    ...(selectedItems.includes(index) ? styles.itemRowSelected : {}),
                  }}
                  onClick={() => toggleItemSelection(index)}
                >
                  <div style={styles.checkbox}>
                    {selectedItems.includes(index) ? '☑️' : '⬜'}
                  </div>
                  <div style={styles.itemInfo}>
                    <div style={styles.itemName}>{item.name}</div>
                    {item.quantity > 1 && (
                      <div style={styles.itemQuantity}>Qty: {item.quantity}</div>
                    )}
                  </div>
                  <div style={styles.itemPrice}>
                    R{item.price.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {selectedItems.length > 0 && (
              <div style={styles.selectedTotal}>
                Selected: {selectedItems.length} items • 
                R{selectedItems
                  .reduce((sum, idx) => sum + extractedData.items[idx].price * extractedData.items[idx].quantity, 0)
                  .toFixed(2)}
              </div>
            )}

            <div style={styles.buttonGroup}>
              <button onClick={handleRetake} style={styles.secondaryButton}>
                🔄 Scan Again
              </button>
              <button
                onClick={handleConfirm}
                style={{
                  ...styles.primaryButton,
                  ...(selectedItems.length === 0 ? styles.buttonDisabled : {}),
                }}
                disabled={selectedItems.length === 0}
              >
                ✓ Add {selectedItems.length} Items
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  hiddenInput: {
    display: 'none',
  },
  modal: {
    backgroundColor: '#1a1a2e',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '480px',
    maxHeight: '90vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#ffffff',
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '4px',
  },
  error: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    color: '#ff6b6b',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
  },
  captureSection: {
    padding: '20px',
    flex: 1,
    overflow: 'auto',
  },
  instructions: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '24px',
    textAlign: 'center',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#667eea',
    color: '#ffffff',
    border: 'none',
    padding: '16px 24px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textAlign: 'center',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    padding: '16px 24px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  tips: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: '12px',
    padding: '16px',
  },
  tipsTitle: {
    color: '#667eea',
    fontSize: '14px',
    fontWeight: '600',
    margin: '0 0 12px 0',
  },
  tipsList: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '13px',
    margin: 0,
    paddingLeft: '20px',
    lineHeight: '1.8',
  },
  previewSection: {
    padding: '20px',
    flex: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  imageContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: '12px',
    overflow: 'hidden',
    minHeight: '200px',
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: '400px',
    objectFit: 'contain',
  },
  processingSection: {
    padding: '60px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '4px solid rgba(255, 255, 255, 0.1)',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '20px',
  },
  processingText: {
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  processingSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '14px',
  },
  reviewSection: {
    padding: '20px',
    flex: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  reviewSubtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '14px',
    margin: 0,
  },
  selectActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  linkButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#667eea',
    fontSize: '13px',
    cursor: 'pointer',
    padding: 0,
  },
  separator: {
    color: 'rgba(255, 255, 255, 0.3)',
  },
  itemsList: {
    flex: 1,
    overflowY: 'auto',
    marginBottom: '16px',
    maxHeight: '300px',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    marginBottom: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  itemRowSelected: {
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
  },
  checkbox: {
    fontSize: '20px',
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '500',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  itemQuantity: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '12px',
    marginTop: '2px',
  },
  itemPrice: {
    color: '#51cf66',
    fontSize: '16px',
    fontWeight: '600',
  },
  selectedTotal: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '14px',
    textAlign: 'center',
    padding: '12px',
    backgroundColor: 'rgba(102, 126, 234, 0.15)',
    borderRadius: '8px',
    marginBottom: '16px',
  },
};

// Add keyframe animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
if (!document.querySelector('#bill-scanner-styles')) {
  styleSheet.id = 'bill-scanner-styles';
  document.head.appendChild(styleSheet);
}

export default BillScanner;

