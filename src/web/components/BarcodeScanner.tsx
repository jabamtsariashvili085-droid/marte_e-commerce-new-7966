import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Camera, Usb, AlertCircle, CheckCircle2,
  SwitchCamera, Scan, Keyboard, ZapOff
} from 'lucide-react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { useBarcodeInput } from '../hooks/useBarcodeInput';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
  initialMode?: 'camera' | 'usb';
}

// ── Camera Mode ─────────────────────────────────────────────
function CameraMode({ onScan }: { onScan: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState('');
  const [error, setError] = useState('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [deviceIdx, setDeviceIdx] = useState(0);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    reader.listVideoInputDevices().then((devs) => {
      setDevices(devs);
      const backIdx = devs.findIndex(d => /back|rear|environment/i.test(d.label));
      const idx = backIdx >= 0 ? backIdx : 0;
      setDeviceIdx(idx);
      setSelectedDevice(devs[idx]?.deviceId || '');
    }).catch(() => setError('კამერა ვერ მოიძებნა. შეამოწმეთ ნებართვა.'));

    return () => { reader.reset(); };
  }, []);

  useEffect(() => {
    if (!selectedDevice || !videoRef.current) return;
    const reader = readerRef.current;
    if (!reader) return;

    setScanning(true);
    setError('');
    setScanned('');

    reader.decodeFromVideoDevice(selectedDevice, videoRef.current, (result, err) => {
      if (result) {
        const code = result.getText();
        setScanned(code);
        setScanning(false);
        reader.reset();
        setTimeout(() => onScan(code), 700);
      }
    }).catch(e => {
      if (!(e instanceof NotFoundException)) {
        setError('კამერაზე წვდომა ვერ მოხერხდა.');
        setScanning(false);
      }
    });

    return () => { reader.reset(); };
  }, [selectedDevice]);

  const switchCamera = () => {
    if (devices.length < 2) return;
    const next = (deviceIdx + 1) % devices.length;
    setDeviceIdx(next);
    setSelectedDevice(devices[next].deviceId);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Viewfinder */}
      <div className="relative rounded-2xl overflow-hidden bg-black aspect-square max-w-xs mx-auto w-full">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />

        {/* Overlay */}
        {!scanned && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Dimmed edges */}
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(rgba(0,0,0,0.45) 0 20%, transparent 20% 80%, rgba(0,0,0,0.45) 80% 100%)',
            }} />
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(90deg, rgba(0,0,0,0.45) 0 15%, transparent 15% 85%, rgba(0,0,0,0.45) 85% 100%)',
            }} />

            {/* Corner brackets */}
            {[
              'top-[18%] left-[15%] border-t-[3px] border-l-[3px]',
              'top-[18%] right-[15%] border-t-[3px] border-r-[3px]',
              'bottom-[18%] left-[15%] border-b-[3px] border-l-[3px]',
              'bottom-[18%] right-[15%] border-b-[3px] border-r-[3px]',
            ].map((cls, i) => (
              <div key={i} className={`absolute w-7 h-7 border-primary ${cls}`} />
            ))}

            {/* Scan line */}
            {scanning && (
              <motion.div
                animate={{ y: ['-28%', '28%', '-28%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-[16%] right-[16%] h-0.5 bg-primary shadow-[0_0_8px_2px_rgba(99,102,241,0.8)]"
              />
            )}
          </div>
        )}

        {/* Success flash */}
        <AnimatePresence>
          {scanned && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute inset-0 bg-emerald-500/25 flex flex-col items-center justify-center gap-3"
            >
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 280 }}>
                <CheckCircle2 size={56} className="text-emerald-400" />
              </motion.div>
              <p className="text-white font-mono font-bold text-sm bg-black/60 px-3 py-1.5 rounded-lg">{scanned}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Switch camera button */}
        {devices.length > 1 && !scanned && (
          <button
            onClick={switchCamera}
            className="absolute bottom-3 right-3 w-9 h-9 rounded-xl bg-black/50 border border-white/20 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
          >
            <SwitchCamera size={16} />
          </button>
        )}

        {/* Scanning badge */}
        {scanning && !scanned && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-primary/30">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-white text-[11px] font-mono">სკანირება...</span>
          </div>
        )}
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
            <AlertCircle size={14} className="text-destructive shrink-0 mt-0.5" />
            <p className="text-destructive text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint */}
      <p className="text-center text-muted-foreground text-xs">
        ბარკოდი ჩასვით მონიშნულ ზონაში · ავტომატური აღმოჩენა
      </p>
    </div>
  );
}

// ── USB / Keyboard Mode ─────────────────────────────────────
function UsbMode({ onScan }: { onScan: (code: string) => void }) {
  const [lastScan, setLastScan] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [active, setActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleScan = useCallback((code: string) => {
    setLastScan(code);
    setActive(true);
    onScan(code);
    setTimeout(() => setActive(false), 1200);
  }, [onScan]);

  // Global USB scanner listener
  useBarcodeInput({ onScan: handleScan, enabled: true });

  // Also focus the manual input so user can type or scanner can fill it
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      handleScan(manualInput.trim());
      setManualInput('');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Status indicator */}
      <div className={`flex flex-col items-center justify-center py-8 rounded-2xl border-2 transition-all duration-300 ${
        active
          ? 'border-emerald-500 bg-emerald-500/10'
          : 'border-dashed border-border bg-muted/30'
      }`}>
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="flex flex-col items-center gap-3">
              <CheckCircle2 size={48} className="text-emerald-400" />
              <p className="font-mono font-bold text-emerald-400 text-sm">{lastScan}</p>
              <p className="text-xs text-emerald-400/70">წაიკითხა!</p>
            </motion.div>
          ) : (
            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3">
              <div className="relative">
                <Usb size={48} className="text-muted-foreground/40" />
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary"
                />
              </div>
              <p className="text-sm text-muted-foreground font-medium">USB სკანერი მოლოდინში</p>
              <p className="text-xs text-muted-foreground/60 text-center">მიაბით USB სკანერი და დასკანეთ ბარკოდი</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex-1 h-px bg-border" />
        <span className="flex items-center gap-1"><Keyboard size={12} /> ან ხელით შეიყვანეთ</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Manual input — also accepts scanner input when focused */}
      <form onSubmit={handleManual} className="flex gap-2">
        <input
          ref={inputRef}
          data-barcode-input="true"
          value={manualInput}
          onChange={e => setManualInput(e.target.value)}
          placeholder="ბარკოდი / SKU..."
          className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:border-primary/60 font-mono"
        />
        <button
          type="submit"
          className="px-4 py-3 rounded-xl gradient-bg text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Scan size={16} />
        </button>
      </form>

      {/* Last scan history */}
      {lastScan && (
        <div className="p-3 rounded-xl bg-muted/40 border border-border/50">
          <p className="text-xs text-muted-foreground mb-1">ბოლო სკანი</p>
          <p className="font-mono font-bold text-sm">{lastScan}</p>
        </div>
      )}

      <div className="flex items-start gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20">
        <Usb size={14} className="text-primary shrink-0 mt-0.5" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">USB სკანერი:</strong> ჩართეთ კომპიუტერში — ავტომატურად მუშაობს.
          ბარკოდის სკანირებისას ეკრანზე ფოკუსი ნებისმიერ ადგილას შეიძლება იყოს.
        </div>
      </div>
    </div>
  );
}

// ── Main Modal ──────────────────────────────────────────────
export default function BarcodeScanner({ onScan, onClose, initialMode = 'camera' }: BarcodeScannerProps) {
  const [mode, setMode] = useState<'camera' | 'usb'>(initialMode);

  const handleScan = useCallback((code: string) => {
    onScan(code);
    onClose();
  }, [onScan, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 16 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm bg-card border border-border rounded-3xl overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Scan size={14} className="text-primary" />
            </div>
            <span className="font-display font-bold text-sm">ბარკოდ სკანერი</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="flex p-3 gap-2 border-b border-border bg-muted/20">
          {([
            { id: 'camera', label: 'კამერა', icon: Camera, desc: 'ტელეფონი / ვებკამ.' },
            { id: 'usb', label: 'USB / BT', icon: Usb, desc: 'USB სკანერი' },
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                mode === tab.id
                  ? 'gradient-bg text-white shadow-md shadow-primary/20'
                  : 'bg-background/60 text-muted-foreground hover:text-foreground border border-border/50'
              }`}
            >
              <tab.icon size={15} />
              <div className="text-left">
                <div className="text-xs font-bold leading-tight">{tab.label}</div>
                <div className={`text-[10px] leading-tight ${mode === tab.id ? 'text-white/70' : 'text-muted-foreground/70'}`}>{tab.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === 'camera' ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === 'camera' ? 12 : -12 }}
              transition={{ duration: 0.18 }}
            >
              {mode === 'camera'
                ? <CameraMode onScan={handleScan} />
                : <UsbMode onScan={handleScan} />
              }
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
