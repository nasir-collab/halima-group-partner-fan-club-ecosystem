import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { BANGLADESH_DIVISIONS } from '../../data/bangladeshGeo';
import { BusinessUnit, UploadedDocument } from '../../types/ecosystem';
import {
  DocumentUploadCard,
  LocationPinPicker,
  OTPVerificationCard,
} from '../ui/SharedUI';
import { HalimaLogo } from '../ui/HalimaLogo';

const BUSINESS_UNITS: BusinessUnit[] = [
  'Halima Telecom (Accessories & Chargers)',
  'Halima Mobile (Feature & Smart Handsets)',
  'Halima Electronics (LED, Switches & Electrical)',
  'Halima Gadgets (Audio, Cables & Lifestyle)',
];

const STEPS = [
  'Welcome',
  'Business Info',
  'Documents',
  'Territory',
  'Capability',
  'Review',
];

export function DistributorOnboarding() {
  const { navigate, submitDistributorApplication } = useEcosystem();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  // Screen 2: Basic Business Info
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('+880 17');
  const [whatsapp, setWhatsapp] = useState('+880 17');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState<
    'Sole Proprietorship' | 'Partnership' | 'Private Limited' | 'Enterprise Syndicate'
  >('Sole Proprietorship');
  const [yearsInBusiness, setYearsInBusiness] = useState('3-5 Years');
  const [otpVerified, setOtpVerified] = useState(false);

  // Screen 3: Documents
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);

  // Screen 4: Territory
  const [division, setDivision] = useState(BANGLADESH_DIVISIONS[0].name);
  const [district, setDistrict] = useState(BANGLADESH_DIVISIONS[0].districts[0].name);
  const [upazila, setUpazila] = useState(BANGLADESH_DIVISIONS[0].districts[0].upazilas[0]);
  const [postalCode, setPostalCode] = useState('1216');
  const [fullAddress, setFullAddress] = useState('');
  const [gpsCoords, setGpsCoords] = useState({ lat: 23.8103, lng: 90.4125 });

  // Screen 5: Capability
  const [existingExperience, setExistingExperience] = useState('');
  const [currentBrands, setCurrentBrands] = useState('');
  const [existingRetailerCount, setExistingRetailerCount] = useState(45);
  const [warehouseAvailable, setWarehouseAvailable] = useState(true);
  const [storageCapacitySqFt, setStorageCapacitySqFt] = useState('2,000 sq ft');
  const [deliveryVehicles, setDeliveryVehicles] = useState('1 Covered Van + 2 Bikes');
  const [salesTeamStrength, setSalesTeamStrength] = useState(5);
  const [monthlyCapacityBDT, setMonthlyCapacityBDT] = useState('৳ 25,00,000 (Illustrative)');
  const [preferredUnits, setPreferredUnits] = useState<BusinessUnit[]>([
    'Halima Telecom (Accessories & Chargers)',
  ]);
  const [preferredTerritory, setPreferredTerritory] = useState('');

  // Screen 6: Terms
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const inner = document.querySelector('[data-scroll-container]');
    if (inner) inner.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, submittedRef]);

  const handleUploadDoc = (doc: UploadedDocument) => {
    setDocuments((prev) => [...prev.filter((d) => d.docType !== doc.docType), doc]);
  };

  const handleRemoveDoc = (docType: UploadedDocument['docType']) => {
    setDocuments((prev) => prev.filter((d) => d.docType !== docType));
  };

  const toggleUnit = (unit: BusinessUnit) => {
    setPreferredUnits((prev) =>
      prev.includes(unit) ? prev.filter((u) => u !== unit) : [...prev, unit]
    );
  };

  const fillDemoSample = () => {
    setBusinessName('Meghna Digital & Mobile Distribution');
    setOwnerName('Md. Kamrul Hasan Mia');
    setMobile('+880 1712-664499');
    setWhatsapp('+880 1712-664499');
    setEmail('kamrul@meghnadigital-demo.bd');
    setBusinessType('Private Limited');
    setYearsInBusiness('6 Years');
    setOtpVerified(true);
    setFullAddress('Plot 18, Main Commercial Road, Kandirpar, Cumilla');
    setDivision('Cumilla');
    setDistrict('Cumilla');
    setUpazila('Adarsha Sadar');
    setPostalCode('3500');
    setExistingExperience('6 years wholesale mobile accessories and electrical supplies');
    setCurrentBrands('Consumer electronics & lighting');
    setExistingRetailerCount(92);
    setPreferredTerritory('Cumilla North & Brahmanbaria Corridor');
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!businessName.trim() || !ownerName.trim() || mobile.trim().length < 10) {
        setError('Please complete business name, owner name, and mobile number.');
        return;
      }
      if (!otpVerified) {
        setError('Please verify your mobile number using the interactive OTP card (demo code: 4829).');
        return;
      }
    }
    if (step === 3 && !fullAddress.trim()) {
      setError('Please enter the full business warehouse/office address.');
      return;
    }
    if (step === 4 && preferredUnits.length === 0) {
      setError('Select at least one preferred Halima business unit.');
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = () => {
    setError('');
    if (!termsAccepted) {
      setError('Please confirm the illustrative declaration and terms before submitting.');
      return;
    }
    const created = submitDistributorApplication({
      businessName,
      ownerName,
      mobile,
      whatsapp: whatsapp || mobile,
      email: email || 'partner@halimagroup-demo.bd',
      businessType,
      yearsInBusiness,
      otpVerified,
      documents,
      division,
      district,
      upazila,
      fullAddress,
      postalCode,
      gpsCoords,
      existingExperience: existingExperience || 'Regional electronics distribution',
      currentBrands: currentBrands || 'Multi-brand retail supply',
      existingRetailerCount,
      warehouseAvailable,
      storageCapacitySqFt,
      deliveryVehicles,
      salesTeamStrength,
      monthlyCapacityBDT,
      preferredUnits,
      preferredTerritory: preferredTerritory || `${district} · ${upazila}`,
    });
    setSubmittedRef(created.referenceNumber);
  };

  if (submittedRef) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-[#F0FDF4] text-[#15803D] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#15803D]">Application Submitted Successfully</p>
          <h2 className="font-display text-2xl font-bold text-[#111315]">{businessName}</h2>
          <p className="text-sm text-[#475467]">
            Your Halima Group distributorship application is now live in the tracking and management verification queue.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Application Reference Number</p>
          <p className="font-mono text-xl font-bold text-[#D71920] tabular-nums mt-1">
            {submittedRef}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('distributor_track')}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold transition-colors"
          >
            Track Application Status
          </button>
          <button
            type="button"
            onClick={() => navigate('admin_portal')}
            className="flex-1 min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-sm font-semibold text-[#111315]"
          >
            Review in Management Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header & Progress Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (step === 0 ? navigate('welcome') : setStep((s) => s - 1))}
          className="min-h-[44px] px-3 -ml-2 rounded-xl text-sm font-medium text-[#475467] hover:text-[#111315] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-xs font-mono tabular-nums text-[#667085]">
          Step {step + 1} / {STEPS.length} · {STEPS[step]}
        </span>
      </div>

      <div className="grid grid-cols-6 gap-1.5">
        {STEPS.map((label, idx) => (
          <div key={label} className="space-y-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? 'bg-[#D71920]' : 'bg-[#E4E7EC]'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Screen 1: Distributor Welcome */}
      {step === 0 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="p-6 sm:p-8 bg-[#111315] text-white space-y-4">
            <HalimaLogo inverted />
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-balance">
              Become an Authorised Halima Group Distributor
            </h1>
            <p className="text-sm text-[#D1D5DB] leading-relaxed">
              Partner with Bangladesh’s homegrown electronics and mobile technology manufacturer across all 64 districts.
            </p>
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
                <Building2 className="w-5 h-5 text-[#D71920]" />
                <h3 className="font-display font-bold text-sm text-[#111315] mt-2">
                  4 Core Business Units
                </h3>
                <p className="text-xs text-[#475467] mt-1">
                  Halima Telecom, Halima Mobile, Halima Electronics &amp; Halima Gadgets.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
                <Truck className="w-5 h-5 text-[#D71920]" />
                <h3 className="font-display font-bold text-sm text-[#111315] mt-2">
                  Territory Protection
                </h3>
                <p className="text-xs text-[#475467] mt-1">
                  Structured division, district and upazila mapping with retailer routing.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
                <ShieldCheck className="w-5 h-5 text-[#D71920]" />
                <h3 className="font-display font-bold text-sm text-[#111315] mt-2">
                  Digital Field Support
                </h3>
                <p className="text-xs text-[#475467] mt-1">
                  Dedicated Territory Sales Rep onboarding and real-time tracking.
                </p>
              </div>
            </div>

            <p className="text-xs text-[#667085]">
              Note: Commercial terms, trade policies, and eligibility criteria are illustrative in this prototype and configurable by Halima Group management.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 min-h-[48px] px-6 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Apply for Distribution</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('distributor_track')}
                className="min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-sm font-semibold text-[#111315]"
              >
                Track Existing Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen 2: Basic Business Information */}
      {step === 1 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111315]">
                Basic Business Information
              </h2>
              <p className="text-xs text-[#475467] mt-0.5">
                Provide proprietor details and verify your Bangladesh mobile number.
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemoSample}
              className="min-h-[38px] px-3 rounded-lg bg-[#F2F4F7] hover:bg-[#E4E7EC] text-xs font-semibold text-[#111315] whitespace-nowrap"
            >
              Auto-fill Demo
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Business / Company Name *
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Padma Telecom Enterprise"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Owner / Proprietor Name *
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Full legal name"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Mobile Number (+880) *
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  setOtpVerified(false);
                }}
                placeholder="+880 17XX-XXXXXX"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                WhatsApp Number (+880)
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="business@example.com"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-[#344054] mb-1.5">
                  Business Type
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as typeof businessType)}
                  className="w-full min-h-[44px] px-2.5 rounded-xl border border-[#D0D5DD] text-sm bg-white focus:outline-none focus:border-[#D71920]"
                >
                  <option value="Sole Proprietorship">Proprietorship</option>
                  <option value="Partnership">Partnership</option>
                  <option value="Private Limited">Private Ltd</option>
                  <option value="Enterprise Syndicate">Syndicate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#344054] mb-1.5">
                  Years in Business
                </label>
                <select
                  value={yearsInBusiness}
                  onChange={(e) => setYearsInBusiness(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 rounded-xl border border-[#D0D5DD] text-sm bg-white focus:outline-none focus:border-[#D71920]"
                >
                  <option value="1-2 Years">1-2 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                  <option value="6 Years">6-10 Years</option>
                  <option value="10+ Years">10+ Years</option>
                </select>
              </div>
            </div>
          </div>

          <OTPVerificationCard
            mobile={mobile}
            verified={otpVerified}
            onVerified={() => setOtpVerified(true)}
          />
        </div>
      )}

      {/* Screen 3: Business Documentation */}
      {step === 2 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">
              Business Documentation
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Upload trade and identity documents (PDF, JPG, PNG) or attach sample files for prototype walkthrough.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                { type: 'Trade Licence', req: true },
                { type: 'National ID (NID)', req: true },
                { type: 'TIN / Tax Identification', req: false },
                { type: 'Business Registration', req: false },
                { type: 'Owner Photograph', req: true },
                { type: 'Supporting Documents', req: false },
              ] as const
            ).map((item) => (
              <DocumentUploadCard
                key={item.type}
                docType={item.type}
                required={item.req}
                existingDoc={documents.find((d) => d.docType === item.type)}
                onUpload={handleUploadDoc}
                onRemove={handleRemoveDoc}
              />
            ))}
          </div>
        </div>
      )}

      {/* Screen 4: Business Location & Territory */}
      {step === 3 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">
              Business Location &amp; Territory
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Select Bangladesh administrative territory and pin your warehouse or office location.
            </p>
          </div>

          <LocationPinPicker
            division={division}
            district={district}
            upazila={upazila}
            postalCode={postalCode}
            gpsCoords={gpsCoords}
            onChange={(patch) => {
              if (patch.division) setDivision(patch.division);
              if (patch.district) setDistrict(patch.district);
              if (patch.upazila) setUpazila(patch.upazila);
              if (patch.postalCode !== undefined) setPostalCode(patch.postalCode);
              if (patch.gpsCoords) setGpsCoords(patch.gpsCoords);
            }}
          />

          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Full Business Address *
            </label>
            <textarea
              rows={2}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="House / Holding, Road, Bazar / Commercial Complex"
              className="w-full p-3 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
            />
          </div>
        </div>
      )}

      {/* Screen 5: Distribution Capability */}
      {step === 4 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">
              Distribution Capability &amp; Infrastructure
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Share your active retail reach, logistics fleet, and preferred Halima Group business units.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Existing Distribution Experience
              </label>
              <input
                type="text"
                value={existingExperience}
                onChange={(e) => setExistingExperience(e.target.value)}
                placeholder="e.g. 5 years mobile & electronics wholesale"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Current Distribution Brands
              </label>
              <input
                type="text"
                value={currentBrands}
                onChange={(e) => setCurrentBrands(e.target.value)}
                placeholder="e.g. Mobile accessories, electrical cables"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Active Retail Outlets Covered
              </label>
              <input
                type="number"
                value={existingRetailerCount}
                onChange={(e) => setExistingRetailerCount(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono tabular-nums focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Sales Team Strength (Reps)
              </label>
              <input
                type="number"
                value={salesTeamStrength}
                onChange={(e) => setSalesTeamStrength(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono tabular-nums focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Storage Capacity
              </label>
              <input
                type="text"
                value={storageCapacitySqFt}
                onChange={(e) => setStorageCapacitySqFt(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Delivery Vehicle Availability
              </label>
              <input
                type="text"
                value={deliveryVehicles}
                onChange={(e) => setDeliveryVehicles(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Estimated Monthly Distribution Capacity (BDT)
              </label>
              <select
                value={monthlyCapacityBDT}
                onChange={(e) => setMonthlyCapacityBDT(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] text-sm bg-white focus:outline-none focus:border-[#D71920]"
              >
                <option value="৳ 15,00,000 (Illustrative)">৳ 15,00,000 (Illustrative)</option>
                <option value="৳ 25,00,000 (Illustrative)">৳ 25,00,000 (Illustrative)</option>
                <option value="৳ 45,00,000 (Illustrative)">৳ 45,00,000 (Illustrative)</option>
                <option value="৳ 60,00,000+ (Illustrative)">৳ 60,00,000+ (Illustrative)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Preferred Operational Territory
              </label>
              <input
                type="text"
                value={preferredTerritory}
                onChange={(e) => setPreferredTerritory(e.target.value)}
                placeholder={`${district} · ${upazila}`}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
            <span className="text-sm font-medium text-[#111315]">Dedicated Warehouse Available</span>
            <button
              type="button"
              onClick={() => setWarehouseAvailable(!warehouseAvailable)}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors ${
                warehouseAvailable ? 'bg-[#111315] text-white' : 'bg-white border border-[#D0D5DD] text-[#475467]'
              }`}
            >
              {warehouseAvailable ? 'Yes, Available' : 'No'}
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#344054]">
              Preferred Halima Business Units *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUSINESS_UNITS.map((unit) => {
                const selected = preferredUnits.includes(unit);
                return (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => toggleUnit(unit)}
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#D71920]/8 border-[#D71920] text-[#D71920]'
                        : 'bg-white border-[#E4E7EC] text-[#344054] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    {unit}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Screen 6: Final Review & Submission */}
      {step === 5 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">
              Review &amp; Submit Application
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Verify all details below. Tap Edit on any section before final submission.
            </p>
          </div>

          <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-xl overflow-hidden">
            <div className="p-4 flex items-start justify-between gap-3 bg-[#F9FAFB]">
              <div>
                <p className="text-xs font-semibold text-[#667085]">Business &amp; Proprietor</p>
                <p className="text-sm font-bold text-[#111315] mt-0.5">{businessName}</p>
                <p className="text-xs text-[#475467] mt-0.5">
                  {ownerName} · {mobile} · {businessType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-[#D71920] min-h-[36px] px-2.5"
              >
                Edit
              </button>
            </div>

            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#667085]">Submitted Documents</p>
                <p className="text-sm font-semibold text-[#111315] mt-0.5">
                  {documents.length} file(s) attached
                </p>
                <p className="text-xs text-[#475467] mt-0.5">
                  {documents.length > 0
                    ? documents.map((d) => d.docType).join(', ')
                    : 'No files attached yet (can be completed later)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-[#D71920] min-h-[36px] px-2.5"
              >
                Edit
              </button>
            </div>

            <div className="p-4 flex items-start justify-between gap-3 bg-[#F9FAFB]">
              <div>
                <p className="text-xs font-semibold text-[#667085]">Territory &amp; Address</p>
                <p className="text-sm font-semibold text-[#111315] mt-0.5">
                  {upazila}, {district}, {division} ({postalCode})
                </p>
                <p className="text-xs text-[#475467] mt-0.5">{fullAddress}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="text-xs font-semibold text-[#D71920] min-h-[36px] px-2.5"
              >
                Edit
              </button>
            </div>

            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#667085]">Distribution Capability</p>
                <p className="text-sm font-semibold text-[#111315] mt-0.5">
                  {existingRetailerCount} Active Retailers · {salesTeamStrength} Sales Reps · {monthlyCapacityBDT}
                </p>
                <p className="text-xs text-[#475467] mt-0.5">{preferredUnits.join(', ')}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="text-xs font-semibold text-[#D71920] min-h-[36px] px-2.5"
              >
                Edit
              </button>
            </div>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] cursor-pointer">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#D71920]"
            />
            <span className="text-xs text-[#475467] leading-relaxed">
              I confirm that the business details submitted are accurate for this Halima Group distributorship application. Commercial trade terms and approval thresholds remain subject to official Halima Group policy.
            </span>
          </label>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Bottom Sticky Action Row for Step 1-5 */}
      {step > 0 && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-sm font-semibold text-[#111315]"
          >
            Previous
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Submit Distributor Application</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
