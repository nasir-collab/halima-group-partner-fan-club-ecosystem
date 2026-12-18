import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  MapPin,
  Sparkles,
  Store,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { BANGLADESH_DIVISIONS } from '../../data/bangladeshGeo';
import { COPY } from '../../data/i18n';
import { ProductCategory, RetailerApplication } from '../../types/ecosystem';
import { LocationPinPicker, OTPVerificationCard, StatusBadge } from '../ui/SharedUI';

const SHOP_TYPES: RetailerApplication['shopType'][] = [
  'Mobile Store',
  'Electronics Shop',
  'General Retailer',
  'Electrical Store',
  'Other',
];

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Mobile Accessories',
  'Chargers and Power Banks',
  'Batteries and Data Cables',
  'Audio Accessories',
  'Halima Mobile',
  'Electrical Products',
  'Lights and Switches',
  'Home Appliances',
];

export function RetailerOnboarding() {
  const {
    language,
    distributors,
    salesReps,
    submitRetailerApplication,
    updateRetailerStatus,
    setActiveRetailerId,
    setRole,
    navigate,
  } = useEcosystem();

  const t = COPY[language];
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  // Screen 1
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('+880 17');
  const [whatsapp, setWhatsapp] = useState('+880 17');
  const [shopCategory, setShopCategory] = useState('Mobile & Electronics');
  const [yearsInBusiness, setYearsInBusiness] = useState('3 Years');
  const [otpVerified, setOtpVerified] = useState(false);

  // Screen 2
  const [shopType, setShopType] = useState<RetailerApplication['shopType']>('Mobile Store');
  const [division, setDivision] = useState(BANGLADESH_DIVISIONS[0].name);
  const [district, setDistrict] = useState(BANGLADESH_DIVISIONS[0].districts[0].name);
  const [upazila, setUpazila] = useState(BANGLADESH_DIVISIONS[0].districts[0].upazilas[0]);
  const [fullAddress, setFullAddress] = useState('');
  const [gpsCoords, setGpsCoords] = useState({ lat: 23.8103, lng: 90.4125 });
  const [storefrontPhotoName, setStorefrontPhotoName] = useState('');
  const [hasTradeLicence, setHasTradeLicence] = useState(false);
  const [tradeLicenceNo, setTradeLicenceNo] = useState('');

  // Screen 3
  const [interestedCategories, setInterestedCategories] = useState<ProductCategory[]>([
    'Mobile Accessories',
    'Chargers and Power Banks',
  ]);

  // Screen 4
  const approvedDistributors = distributors.filter((d) => d.stage === 'approved');
  const [assignedDistributorId, setAssignedDistributorId] = useState<string>(
    approvedDistributors[0]?.distributorId || ''
  );
  const [requestAssignment, setRequestAssignment] = useState(false);

  // Screen 5
  const [createdRecord, setCreatedRecord] = useState<RetailerApplication | null>(null);

  const matchingRep = salesReps.find((r) => r.division === division) || salesReps[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const inner = document.querySelector('[data-scroll-container]');
    if (inner) inner.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  useEffect(() => {
    const byDiv = approvedDistributors.find((d) => d.division === division);
    if (byDiv?.distributorId) {
      setAssignedDistributorId(byDiv.distributorId);
    }
  }, [division]);

  const fillDemoRetailer = () => {
    setShopName('Desh Bangla Mobile & Power House');
    setOwnerName('Md. Shakibul Islam');
    setMobile('+880 1814-772311');
    setWhatsapp('+880 1814-772311');
    setShopCategory('Mobile & Electronics');
    setYearsInBusiness('4 Years');
    setOtpVerified(true);
    setDivision('Cumilla');
    setDistrict('Cumilla');
    setUpazila('Adarsha Sadar');
    setFullAddress('Shop 22, Rajganj Bazar Super Market, Cumilla');
    setStorefrontPhotoName('desh_bangla_storefront.jpg');
    setHasTradeLicence(true);
    setTradeLicenceNo('CUM-TRD-2026-4410');
  };

  const findNearestDistributor = () => {
    const byDiv = approvedDistributors.find((d) => d.division === division);
    const match = byDiv || approvedDistributors[0];
    if (match?.distributorId) {
      setAssignedDistributorId(match.distributorId);
      setRequestAssignment(false);
    } else {
      setRequestAssignment(true);
    }
  };

  const toggleCategory = (cat: ProductCategory) => {
    setInterestedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleNext = () => {
    setError('');
    if (step === 0) {
      if (!shopName.trim() || !ownerName.trim() || mobile.trim().length < 10) {
        setError('Please enter shop name, owner name, and Bangladesh mobile number.');
        return;
      }
      if (!otpVerified) {
        setError('Verify mobile number using the interactive OTP simulation (4829).');
        return;
      }
    }
    if (step === 1 && !fullAddress.trim()) {
      setError('Please enter the shop address.');
      return;
    }
    if (step === 2 && interestedCategories.length === 0) {
      setError('Select at least one Halima product category.');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleFinish = () => {
    const created = submitRetailerApplication({
      shopName,
      ownerName,
      mobile,
      whatsapp: whatsapp || mobile,
      shopCategory,
      yearsInBusiness,
      shopType,
      division,
      district,
      upazila,
      fullAddress,
      gpsCoords,
      storefrontPhotoName: storefrontPhotoName || 'storefront_capture.jpg',
      hasTradeLicence,
      tradeLicenceNo: hasTradeLicence ? tradeLicenceNo : undefined,
      interestedCategories,
      assignedDistributorId: requestAssignment ? undefined : assignedDistributorId,
      distributorAssignmentRequested: requestAssignment,
      territoryLabel: `${district} · ${upazila}`,
      assignedRepId: matchingRep.id,
      otpVerified,
    });
    setCreatedRecord(created);
    setStep(4);
  };

  const handleDemoApproveAndOpen = () => {
    if (!createdRecord) return;
    const distId = assignedDistributorId || approvedDistributors[0]?.distributorId;
    updateRetailerStatus(createdRecord.id, 'approved', distId, 'Instant prototype verification');
    setRole('retailer');
    navigate('retailer_portal');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (step === 0 || step === 4 ? navigate('welcome') : setStep((s) => s - 1))}
          className="min-h-[44px] px-3 -ml-2 rounded-xl text-sm font-medium text-[#475467] hover:text-[#111315] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step === 4 ? 'Home' : 'Back'}</span>
        </button>
        <span className="text-xs font-mono tabular-nums text-[#667085]">
          Retailer Onboarding · Step {step + 1} / 5
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= step ? 'bg-[#D71920]' : 'bg-[#E4E7EC]'
            }`}
          />
        ))}
      </div>

      {/* Screen 1: Registration */}
      {step === 0 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#D71920]">Fast Mobile Onboarding</p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111315] mt-0.5">
                {t.growWithHalima}
              </h1>
              <p className="text-xs text-[#475467] mt-1">
                Register your retail store in under 2 minutes to connect with an authorised Halima Group distributor.
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemoRetailer}
              className="min-h-[38px] px-3 rounded-lg bg-[#F2F4F7] hover:bg-[#E4E7EC] text-xs font-semibold text-[#111315] whitespace-nowrap shrink-0"
            >
              Auto-fill Demo
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Shop / Business Name *
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Mayer Doa Telecom"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Owner Name *
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Proprietor full name"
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
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Shop Category
              </label>
              <input
                type="text"
                value={shopCategory}
                onChange={(e) => setShopCategory(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1.5">
                Existing Business Experience
              </label>
              <select
                value={yearsInBusiness}
                onChange={(e) => setYearsInBusiness(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
              >
                <option value="New Shop (<1 Year)">New Shop (&lt;1 Year)</option>
                <option value="1-2 Years">1-2 Years</option>
                <option value="3 Years">3-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </div>
          </div>

          <OTPVerificationCard
            mobile={mobile}
            verified={otpVerified}
            onVerified={() => setOtpVerified(true)}
          />
        </div>
      )}

      {/* Screen 2: Shop Details */}
      {step === 1 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">Shop Details &amp; Location</h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Pin your shop location so our territory team can assign the closest distributor.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#344054]">Shop Type</label>
            <div className="flex flex-wrap gap-2">
              {SHOP_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setShopType(type)}
                  className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                    shopType === type
                      ? 'bg-[#111315] border-[#111315] text-white'
                      : 'bg-white border-[#D0D5DD] text-[#344054] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <LocationPinPicker
            division={division}
            district={district}
            upazila={upazila}
            gpsCoords={gpsCoords}
            onChange={(patch) => {
              if (patch.division) setDivision(patch.division);
              if (patch.district) setDistrict(patch.district);
              if (patch.upazila) setUpazila(patch.upazila);
              if (patch.gpsCoords) setGpsCoords(patch.gpsCoords);
            }}
          />

          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Full Shop Address *
            </label>
            <input
              type="text"
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="Shop No, Market / Road Name"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111315]">Storefront Photograph</p>
                <p className="text-[11px] text-[#667085] truncate">
                  {storefrontPhotoName || 'Tap to capture or attach'}
                </p>
              </div>
              <label className="min-h-[40px] px-3 rounded-lg bg-white border border-[#D0D5DD] text-xs font-semibold text-[#111315] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Camera className="w-3.5 h-3.5 text-[#D71920]" />
                <span>{storefrontPhotoName ? 'Change' : 'Capture'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setStorefrontPhotoName(f.name);
                  }}
                />
              </label>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#111315]">Trade Licence</p>
                <p className="text-[11px] text-[#667085]">Optional / policy-dependent</p>
              </div>
              <button
                type="button"
                onClick={() => setHasTradeLicence(!hasTradeLicence)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  hasTradeLicence
                    ? 'bg-[#15803D] text-white'
                    : 'bg-white border border-[#D0D5DD] text-[#475467]'
                }`}
              >
                {hasTradeLicence ? 'Available' : 'Not Yet'}
              </button>
            </div>
          </div>

          {hasTradeLicence && (
            <input
              type="text"
              value={tradeLicenceNo}
              onChange={(e) => setTradeLicenceNo(e.target.value)}
              placeholder="Trade Licence Number (optional)"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono"
            />
          )}
        </div>
      )}

      {/* Screen 3: Business Preferences */}
      {step === 2 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111315]">
              Interested Halima Product Categories
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Select all categories you wish to stock in your outlet.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRODUCT_CATEGORIES.map((cat) => {
              const selected = interestedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold flex items-center justify-between transition-colors ${
                    selected
                      ? 'bg-[#D71920]/8 border-[#D71920] text-[#D71920]'
                      : 'bg-white border-[#E4E7EC] text-[#344054] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <span>{cat}</span>
                  {selected && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Screen 4: Distributor Mapping */}
      {step === 3 && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111315]">
                Authorised Distributor Mapping
              </h2>
              <p className="text-xs text-[#475467] mt-0.5">
                Territory: {upazila}, {district}, {division} · Follow-up Rep: {matchingRep.name}
              </p>
            </div>
            <button
              type="button"
              onClick={findNearestDistributor}
              className="min-h-[42px] px-3.5 rounded-xl bg-[#111315] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D71920]" />
              <span>Find Nearest Distributor</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {approvedDistributors.map((dist) => {
              const selected = !requestAssignment && assignedDistributorId === dist.distributorId;
              const sameDivision = dist.division === division;
              return (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => {
                    setRequestAssignment(false);
                    setAssignedDistributorId(dist.distributorId || '');
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                    selected
                      ? 'border-[#D71920] bg-[#D71920]/5'
                      : 'border-[#E4E7EC] bg-white hover:bg-[#F7F8FA]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Building2 className="w-5 h-5 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-[#111315]">{dist.businessName}</p>
                      <p className="text-xs text-[#475467] mt-0.5">
                        {dist.preferredTerritory} · {dist.division}
                      </p>
                      <p className="text-[11px] font-mono text-[#667085] mt-1">
                        {dist.distributorId} {sameDivision ? '· Nearest Territory Match' : ''}
                      </p>
                    </div>
                  </div>
                  {selected && <CheckCircle2 className="w-5 h-5 text-[#D71920] shrink-0" />}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setRequestAssignment(true)}
              className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                requestAssignment
                  ? 'border-[#111315] bg-[#111315]/5'
                  : 'border-[#E4E7EC] bg-[#F7F8FA]'
              }`}
            >
              <div>
                <p className="text-sm font-bold text-[#111315]">
                  Request Halima Sales Team to Assign Distributor
                </p>
                <p className="text-xs text-[#475467]">
                  Territory Rep {matchingRep.name} will verify your outlet and map supply.
                </p>
              </div>
              {requestAssignment && <CheckCircle2 className="w-5 h-5 text-[#111315] shrink-0" />}
            </button>
          </div>
        </div>
      )}

      {/* Screen 5: Confirmation */}
      {step === 4 && createdRecord && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-6 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#15803D] mx-auto flex items-center justify-center">
              <Store className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-[#15803D]">Retailer Application Submitted</p>
            <h2 className="font-display text-2xl font-bold text-[#111315]">
              {createdRecord.shopName}
            </h2>
            <p className="font-mono text-lg font-bold text-[#D71920]">
              {createdRecord.referenceNumber}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#667085]">Territory</span>
              <span className="font-semibold text-[#111315]">{createdRecord.territoryLabel}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#667085]">Assigned Distributor</span>
              <span className="font-semibold text-[#111315]">
                {createdRecord.assignedDistributorId || 'Assignment Requested'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#667085]">Sales Representative</span>
              <span className="font-semibold text-[#111315]">{matchingRep.name}</span>
            </div>
            <div className="flex justify-between gap-2 items-center">
              <span className="text-[#667085]">Verification Status</span>
              <StatusBadge status="pending" label="Under Verification" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleDemoApproveAndOpen}
              className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Demo: Approve &amp; Open Retailer Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveRetailerId('HAL-RET-2041');
                navigate('retailer_portal');
              }}
              className="min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white text-sm font-semibold text-[#111315]"
            >
              View Demo Portal
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
          {error}
        </div>
      )}

      {step < 4 && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? navigate('welcome') : setStep((s) => s - 1))}
            className="min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white text-sm font-semibold text-[#111315]"
          >
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-sm font-semibold"
            >
              Complete Registration
            </button>
          )}
        </div>
      )}
    </div>
  );
}
