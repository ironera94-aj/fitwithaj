import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';
import { ZoomIn, Check, X } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { processLogoImage } from '../../utils/imageUtils';

export function LogoCropModal({ isOpen, imageSrc, onClose, onSave }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [saving, setSaving] = useState(false);

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!imageSrc) return;
    setSaving(true);
    try {
      const result = await processLogoImage(imageSrc, {
        cropArea: croppedAreaPixels,
        squareSize: 512,
      });
      onSave(result);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crop & Zoom Square Icon"
      subtitle="Fit your icon inside the 1:1 square frame (saved at max 512×512)."
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <div className="relative h-72 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <ZoomIn
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
            strokeWidth={1.5}
          />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom icon"
            className="w-full accent-[var(--accent)]"
          />
          <span className="w-12 text-right text-xs font-semibold tabular-nums text-[var(--text-muted)]">
            {zoom.toFixed(1)}x
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            <X className="h-4 w-4" strokeWidth={1.5} />
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={saving}>
            <Check className="h-4 w-4" strokeWidth={1.5} />
            {saving ? 'Saving...' : 'Save Icon'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
