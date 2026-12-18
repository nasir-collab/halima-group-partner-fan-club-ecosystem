import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Upload,
  MapPin,
  X,
  ShieldCheck,
  Navigation,
  Trash2,
} from 'lucide-react';
import { BANGLADESH_DIVISIONS } from '../../data/bangladeshGeo';
import { UploadedDocument } from '../../types/ecosystem';

export function StatusBadge({
  status,
  label,
}: {
  status: 'approved' | 'pending' | 'warning' | 'rejected' | 'neutral';
  label: string;
}) {
  const styles = {
    approved: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
    pending: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
    warning: 'text-[#C2410C] bg-[#FFF7ED] border-[#FED7AA]',
    rejected: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    neutral: 'text-[#344054] bg-[#F2F4F7] border-[#E4E7EC]',
  };

  const Icon =
    status === 'approved'
      ? CheckCircle2
      : status === 'rejected'
      ? AlertCircle
      : status === 'warning'
      ? AlertCircle
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${styles[status]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function OTPVerificationCard({
  mobile,
  verified,
  onVerified,
}: {
  mobile: string;
  verified: boolean;
  onVerified: () => void;
}) {
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setOtpSent(false);
    setOtpCode('');
    setError('');
  }, [mobile]);

  const handleSend = () => {
    const digits = mobile.replace(/\D/g, '');
    if (!mobile || digits.length < 10) {
      setError('Enter a valid Bangladesh mobile number (+880 1XXXXXXXXX) first.');
      return;
    }
    setError('');
    setOtpSent(true);
  };

  const handleConfirm = () => {
    if (otpCode.trim() === '4829' || otpCode.trim().length === 4) {
      setError('');
      onVerified();
    } else {
      setError('Enter the 4-digit demo OTP (use 4829).');
    }
  };

  if (verified) {
    return (
      <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#111315]">Mobile OTP Verified</p>
            <p className="text-xs text-[#475467] font-mono tabular-nums">{mobile}</p>
          </div>
        </div>
        <span className="text-xs font-medium text-[#15803D]">Confirmed</span>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#111315]">Interactive Mobile OTP Verification</p>
          <p className="text-xs text-[#475467]">
            Simulated SMS / WhatsApp OTP · Demo code: <span className="font-mono font-semibold text-[#111315]">4829</span>
          </p>
        </div>
        {!otpSent && (
          <button
            type="button"
            onClick={handleSend}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-lg bg-[#111315] text-white hover:bg-[#272A2E] transition-colors whitespace-nowrap shrink-0"
          >
            Send OTP
          </button>
        )}
      </div>

      {otpSent && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            maxLength={4}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            placeholder="4-digit OTP (4829)"
            aria-label="Enter 4-digit OTP"
            className="flex-1 min-h-[44px] px-3.5 rounded-lg bg-white border border-[#D0D5DD] font-mono text-sm tracking-widest focus:outline-none focus:border-[#D71920]"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOtpCode('4829')}
              className="min-h-[44px] px-3 text-xs font-medium text-[#475467] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] whitespace-nowrap"
            >
              Auto-fill 4829
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="min-h-[44px] px-4 text-xs font-semibold text-white bg-[#D71920] rounded-lg hover:bg-[#B01117] transition-colors whitespace-nowrap"
            >
              Verify
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-[#B91C1C] font-medium">{error}</p>}
    </div>
  );
}

export function DocumentUploadCard({
  docType,
  required,
  existingDoc,
  onUpload,
  onRemove,
}: {
  docType: UploadedDocument['docType'];
  required?: boolean;
  existingDoc?: UploadedDocument;
  onUpload: (doc: UploadedDocument) => void;
  onRemove: (docType: UploadedDocument['docType']) => void;
}) {
  const [fileError, setFileError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File exceeds 5 MB limit. Please choose a smaller file.');
      return;
    }
    setFileError('');
    const sizeKb = Math.max(12, Math.round(file.size / 1024));
    onUpload({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      docType,
      fileName: file.name,
      fileSize: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      mimeType: file.type || 'application/pdf',
      uploadedAt: new Date().toISOString().split('T')[0],
      verified: true,
    });
  };

  const handleDemoAttach = () => {
    const slug = docType.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const isPhoto = docType.includes('Photograph');
    onUpload({
      id: `doc-${Date.now()}-${Math.random()}`,
      docType,
      fileName: `${slug}_sample.${isPhoto ? 'jpg' : 'pdf'}`,
      fileSize: isPhoto ? '480 KB' : '1.1 MB',
      mimeType: isPhoto ? 'image/jpeg' : 'application/pdf',
      uploadedAt: new Date().toISOString().split('T')[0],
      verified: true,
    });
  };

  return (
    <div className="p-4 rounded-xl bg-white border border-[#E4E7EC] flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#111315]">
            {docType}
            {required && <span className="text-[#D71920] ml-1">*</span>}
          </p>
          <p className="text-xs text-[#667085]">Accepted: PDF, JPG, PNG · Max 5 MB</p>
        </div>
        {existingDoc ? (
          <StatusBadge status="approved" label="Attached" />
        ) : (
          <StatusBadge status="neutral" label={required ? 'Required' : 'Optional'} />
        )}
      </div>

      {existingDoc ? (
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#F7F8FA] border border-[#E4E7EC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-[#D71920] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#111315] truncate">{existingDoc.fileName}</p>
              <p className="text-[11px] text-[#667085] font-mono tabular-nums">
                {existingDoc.fileSize} · {existingDoc.uploadedAt}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRemove(docType)}
            aria-label={`Remove ${docType}`}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#667085] hover:text-[#D71920] rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <label className="min-h-[44px] flex-1 px-3.5 py-2 rounded-lg border border-dashed border-[#D0D5DD] bg-[#F9FAFB] hover:bg-[#F2F4F7] cursor-pointer flex items-center justify-center gap-2 text-xs font-semibold text-[#344054] transition-colors">
            <Upload className="w-4 h-4 text-[#D71920]" />
            <span>Upload File</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          <button
            type="button"
            onClick={handleDemoAttach}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E7EC] bg-white hover:bg-[#F9FAFB] text-xs font-medium text-[#475467] whitespace-nowrap"
          >
            Use Sample
          </button>
        </div>
      )}
      {fileError && <p className="text-xs text-[#B91C1C] font-medium">{fileError}</p>}
    </div>
  );
}

export function LocationPinPicker({
  division,
  district,
  upazila,
  postalCode,
  gpsCoords,
  onChange,
}: {
  division: string;
  district: string;
  upazila: string;
  postalCode?: string;
  gpsCoords: { lat: number; lng: number };
  onChange: (patch: {
    division?: string;
    district?: string;
    upazila?: string;
    postalCode?: string;
    gpsCoords?: { lat: number; lng: number };
  }) => void;
}) {
  const activeDiv = BANGLADESH_DIVISIONS.find((d) => d.name === division) || BANGLADESH_DIVISIONS[0];
  const activeDist =
    activeDiv.districts.find((d) => d.name === district) || activeDiv.districts[0];

  const handleDivision = (newDivName: string) => {
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === newDivName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    onChange({
      division: divObj.name,
      district: firstDist.name,
      upazila: firstDist.upazilas[0],
      postalCode: `${firstDist.postalPrefix}00`,
      gpsCoords: { lat: firstDist.lat, lng: firstDist.lng },
    });
  };

  const handleDistrict = (newDistName: string) => {
    const distObj = activeDiv.districts.find((d) => d.name === newDistName) || activeDiv.districts[0];
    onChange({
      district: distObj.name,
      upazila: distObj.upazilas[0],
      postalCode: `${distObj.postalPrefix}00`,
      gpsCoords: { lat: distObj.lat, lng: distObj.lng },
    });
  };

  const handleCaptureGps = () => {
    const jitterLat = Number((activeDist.lat + (Math.random() * 0.008 - 0.004)).toFixed(4));
    const jitterLng = Number((activeDist.lng + (Math.random() * 0.008 - 0.004)).toFixed(4));
    onChange({ gpsCoords: { lat: jitterLat, lng: jitterLng } });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#344054] mb-1.5">Division</label>
          <select
            value={activeDiv.name}
            onChange={(e) => handleDivision(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D0D5DD] text-sm text-[#111315] focus:outline-none focus:border-[#D71920]"
          >
            {BANGLADESH_DIVISIONS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.nameBn})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#344054] mb-1.5">District</label>
          <select
            value={activeDist.name}
            onChange={(e) => handleDistrict(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D0D5DD] text-sm text-[#111315] focus:outline-none focus:border-[#D71920]"
          >
            {activeDiv.districts.map((dist) => (
              <option key={dist.name} value={dist.name}>
                {dist.name} ({dist.nameBn})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#344054] mb-1.5">Upazila / Thana</label>
          <select
            value={upazila || activeDist.upazilas[0]}
            onChange={(e) => onChange({ upazila: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D0D5DD] text-sm text-[#111315] focus:outline-none focus:border-[#D71920]"
          >
            {activeDist.upazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      {postalCode !== undefined && (
        <div>
          <label className="block text-xs font-medium text-[#344054] mb-1.5">Postal Code</label>
          <input
            type="text"
            value={postalCode}
            onChange={(e) => onChange({ postalCode: e.target.value })}
            placeholder="e.g. 1216"
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D0D5DD] text-sm font-mono tabular-nums focus:outline-none focus:border-[#D71920]"
          />
        </div>
      )}

      <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] overflow-hidden">
        <div className="relative h-36 bg-[#EEF1F5] flex items-center justify-center overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-50" viewBox="0 0 400 160">
            <path d="M0 40 H400 M0 80 H400 M0 120 H400 M80 0 V160 M160 0 V160 M240 0 V160 M320 0 V160" stroke="#CBD5E1" strokeWidth="1" />
            <path d="M20 130 Q 140 60 220 85 T 380 30" stroke="#94A3B8" strokeWidth="3" fill="none" strokeDasharray="6 4" />
          </svg>
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-[#D71920] text-white flex items-center justify-center shadow-md">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="mt-1.5 px-2.5 py-0.5 rounded bg-white border border-[#E4E7EC] text-[11px] font-medium text-[#111315] shadow-xs">
              {upazila || activeDist.upazilas[0]}, {activeDist.name}
            </span>
          </div>
        </div>
        <div className="p-3 flex items-center justify-between gap-3 bg-white border-t border-[#E4E7EC]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#111315]">Simulated Map Pin & GPS</p>
            <p className="text-[11px] font-mono tabular-nums text-[#667085]">
              {gpsCoords.lat.toFixed(4)}° N, {gpsCoords.lng.toFixed(4)}° E
            </p>
          </div>
          <button
            type="button"
            onClick={handleCaptureGps}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#111315] text-white text-xs font-semibold hover:bg-[#272A2E] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Pin GPS</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function BottomSheetModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E7EC] max-h-[88vh] flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#D0D5DD] rounded-full mx-auto mt-3" />
        <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
          <h3 className="font-display font-bold text-base text-[#111315] truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#475467] hover:bg-[#F2F4F7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
