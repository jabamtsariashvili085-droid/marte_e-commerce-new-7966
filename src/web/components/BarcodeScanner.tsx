import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Flashlight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState('');
  const [error, setError] = useState('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState('');

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    reader.listVideoInputDevices().then((devs) => {
      setDevices(devs);
      // prefer back camera
      const back = devs.find(d => /back|rear|environment/i.test(d.label));
      const id = back?.deviceId || devs[0]?.deviceId || '';
      setSelectedDevice(id);
    }).catch(() => setError('კამერა ვერ მოიძებნა'));

    return () => {
      reader.reset();
    };
  }, []);

  useEffect(() => {
    if (!selectedDevice || !videoRef.current) return;

    const reader = readerRef.current;
    if (!reader) return;

    setScanning(true);
    setError('');

    reader.decodeFromVideoDevice(selectedDevice, videoRef.current, (result, err) => {
      if (result) {
        const code = result.getText();
        setScanned(code);
        setScanning(false);
        reader.reset();

        // Brief success flash then callback
        setTimeout(() => {
          onScan(code);
          onClose();
        }, 800);
      }
      // ignore NotFoundException (no barcode in frame yet)
    }).catch(e => {
      if (!(e instanceof NotFoundException)) {
        setError('კამერაზე წვდომა ვერ მოხერხდა. გამოიყენეთ HTTPS ან localhost.');
        setScanning(false);
      }
    });

    return () => { reader.reset(); };
  }, [selectedDevice]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.95)' }}
    >
      {/* Header */}
      <div className="w-full max-w-sm flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-primary" />
          <span className="text-white font-display font-bold">ბარკოდ სკანერი</span>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Viewfinder */}
      <div className="relative w-full max-w-sm mx-4">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-black">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
          />

          {/* Scanning overlay */}
          {!scanned && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Corner brackets */}
              {[
                'top-6 left-6 border-t-2 border-l-2',
                'top-6 right-6 border-t-2 border-r-2',
                'bottom-6 left-6 border-b-2 border-l-2',
                'bottom-6 right-6 border-b-2 border-r-2',
              ].map((cls, i) => (
                <div key={i} className={`absolute w-8 h-8 border-primary rounded-sm ${cls}`} />
              ))}

              {/* Scanning line */}
              {scanning && (
                <motion.div
                  animate={{ y: ['-35%', '35%', '-35%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-8 right-8 h-0.5 bg-primary/80 shadow-lg shadow-primary"
                />
              )}
            </div>
          )}

          {/* Success overlay */}
          <AnimatePresence>
            {scanned && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-emerald-500/20 backdrop-blur-sm flex flex-col items-center justify-center gap-3"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <CheckCircle2 size={52} className="text-emerald-400" />
                </motion.div>
                <p className="text-white font-mono font-bold text-sm">{scanned}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20"
            >
              <AlertCircle size={15} className="text-destructive shrink-0 mt-0.5" />
              <p className="text-destructive text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera select */}
        {devices.length > 1 && (
          <div className="mt-3">
            <select
              value={selectedDevice}
              onChange={e => setSelectedDevice(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-primary"
            >
              {devices.map(d => (
                <option key={d.deviceId} value={d.deviceId} className="bg-gray-900">
                  {d.label || `Camera ${d.deviceId.slice(0, 6)}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <p className="text-white/30 text-xs font-mono mt-6 text-center px-8">
        ბარკოდი ჩასვით კამერის გამოსახულებაში სკანირებისთვის
      </p>
    </motion.div>
  );
}
