export interface DistrictGeo {
  name: string;
  nameBn: string;
  upazilas: string[];
  postalPrefix: string;
  lat: number;
  lng: number;
}

export interface DivisionGeo {
  name: string;
  nameBn: string;
  districts: DistrictGeo[];
}

export const BANGLADESH_DIVISIONS: DivisionGeo[] = [
  {
    name: 'Dhaka',
    nameBn: 'ঢাকা',
    districts: [
      {
        name: 'Dhaka',
        nameBn: 'ঢাকা',
        upazilas: ['Mirpur', 'Uttara', 'Motijheel', 'Gulshan', 'Dhanmondi', 'Savar', 'Keraniganj', 'Jatrabari'],
        postalPrefix: '12',
        lat: 23.8103,
        lng: 90.4125,
      },
      {
        name: 'Gazipur',
        nameBn: 'গাজীপুর',
        upazilas: ['Gazipur Sadar', 'Tongi', 'Kaliakair', 'Sreepur', 'Kapasia'],
        postalPrefix: '17',
        lat: 24.0023,
        lng: 90.4264,
      },
      {
        name: 'Narayanganj',
        nameBn: 'নারায়ণগঞ্জ',
        upazilas: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj', 'Sonargaon'],
        postalPrefix: '14',
        lat: 23.6238,
        lng: 90.5000,
      },
      {
        name: 'Tangail',
        nameBn: 'টাঙ্গাইল',
        upazilas: ['Tangail Sadar', 'Mirzapur', 'Madhupur', 'Kalihati'],
        postalPrefix: '19',
        lat: 24.2513,
        lng: 89.9167,
      },
    ],
  },
  {
    name: 'Cumilla',
    nameBn: 'কুমিল্লা',
    districts: [
      {
        name: 'Cumilla',
        nameBn: 'কুমিল্লা',
        upazilas: ['Adarsha Sadar', 'Daudkandi', 'Laksam', 'Chauddagram', 'Debidwar', 'Burichang', 'Kotbari'],
        postalPrefix: '35',
        lat: 23.4607,
        lng: 91.1809,
      },
      {
        name: 'Brahmanbaria',
        nameBn: 'ব্রাহ্মণবাড়িয়া',
        upazilas: ['Brahmanbaria Sadar', 'Ashuganj', 'Kasba', 'Nabinagar'],
        postalPrefix: '34',
        lat: 23.9571,
        lng: 91.1119,
      },
      {
        name: 'Chandpur',
        nameBn: 'চাঁদপুর',
        upazilas: ['Chandpur Sadar', 'Hajiganj', 'Matlab North', 'Shahrasti'],
        postalPrefix: '36',
        lat: 23.2333,
        lng: 90.6713,
      },
    ],
  },
  {
    name: 'Chattogram',
    nameBn: 'চট্টগ্রাম',
    districts: [
      {
        name: 'Chattogram',
        nameBn: 'চট্টগ্রাম',
        upazilas: ['Agrabad', 'GEC / Nasirabad', 'Kotwali', 'Halishahar', 'Pahartali', 'Sitakunda', 'Patiya'],
        postalPrefix: '40',
        lat: 22.3569,
        lng: 91.7832,
      },
      {
        name: 'Cox’s Bazar',
        nameBn: 'কক্সবাজার',
        upazilas: ['Cox’s Bazar Sadar', 'Chakaria', 'Teknaf', 'Ukhiya'],
        postalPrefix: '47',
        lat: 21.4272,
        lng: 92.0058,
      },
      {
        name: 'Noakhali',
        nameBn: 'নোয়াখালী',
        upazilas: ['Noakhali Sadar', 'Begumganj (Chowmuhani)', 'Companiganj', 'Senbagh'],
        postalPrefix: '38',
        lat: 22.8696,
        lng: 91.0994,
      },
    ],
  },
  {
    name: 'Sylhet',
    nameBn: 'সিলেট',
    districts: [
      {
        name: 'Sylhet',
        nameBn: 'সিলেট',
        upazilas: ['Sylhet Sadar', 'Zindabazar', 'Beanibazar', 'Golapganj', 'Companiganj'],
        postalPrefix: '31',
        lat: 24.8949,
        lng: 91.8687,
      },
      {
        name: 'Moulvibazar',
        nameBn: 'মৌলভীবাজার',
        upazilas: ['Moulvibazar Sadar', 'Sreemangal', 'Kulaura'],
        postalPrefix: '32',
        lat: 24.4829,
        lng: 91.7774,
      },
    ],
  },
  {
    name: 'Khulna',
    nameBn: 'খুলনা',
    districts: [
      {
        name: 'Khulna',
        nameBn: 'খুলনা',
        upazilas: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur'],
        postalPrefix: '91',
        lat: 22.8456,
        lng: 89.5403,
      },
      {
        name: 'Jashore',
        nameBn: 'যশোর',
        upazilas: ['Jashore Sadar', 'Benapole', 'Jhikargachha', 'Abhaynagar'],
        postalPrefix: '74',
        lat: 23.1634,
        lng: 89.2182,
      },
    ],
  },
  {
    name: 'Rajshahi',
    nameBn: 'রাজশাহী',
    districts: [
      {
        name: 'Rajshahi',
        nameBn: 'রাজশাহী',
        upazilas: ['Boalia', 'Motihar', 'Rajpara', 'Paba', 'Godagari'],
        postalPrefix: '60',
        lat: 24.3745,
        lng: 88.6042,
      },
      {
        name: 'Bogura',
        nameBn: 'বগুড়া',
        upazilas: ['Bogura Sadar', 'Sherpur', 'Shibganj', 'Dupchanchia'],
        postalPrefix: '58',
        lat: 24.8465,
        lng: 89.3773,
      },
    ],
  },
  {
    name: 'Rangpur',
    nameBn: 'রংপুর',
    districts: [
      {
        name: 'Rangpur',
        nameBn: 'রংপুর',
        upazilas: ['Rangpur Sadar', 'Mithapukur', 'Pirganj', 'Badarganj'],
        postalPrefix: '54',
        lat: 25.7439,
        lng: 89.2752,
      },
      {
        name: 'Dinajpur',
        nameBn: 'দিনাজপুর',
        upazilas: ['Dinajpur Sadar', 'Birganj', 'Parbatipur'],
        postalPrefix: '52',
        lat: 25.6217,
        lng: 88.6354,
      },
    ],
  },
  {
    name: 'Barishal',
    nameBn: 'বরিশাল',
    districts: [
      {
        name: 'Barishal',
        nameBn: 'বরিশাল',
        upazilas: ['Barishal Sadar', 'Bakerganj', 'Babuganj', 'Gournadi'],
        postalPrefix: '82',
        lat: 22.7010,
        lng: 90.3535,
      },
      {
        name: 'Patuakhali',
        nameBn: 'পটুয়াখালী',
        upazilas: ['Patuakhali Sadar', 'Kalapara', 'Galachipa'],
        postalPrefix: '86',
        lat: 22.3596,
        lng: 90.3296,
      },
    ],
  },
];

export const UNCOVERED_TERRITORIES = [
  { division: 'Barishal', district: 'Bhola', upazila: 'Char Fasson', potentialOutlets: 145, priority: 'High' },
  { division: 'Rangpur', district: 'Kurigram', upazila: 'Kurigram Sadar', potentialOutlets: 110, priority: 'High' },
  { division: 'Sylhet', district: 'Sunamganj', upazila: 'Sunamganj Sadar', potentialOutlets: 95, priority: 'Medium' },
  { division: 'Khulna', district: 'Satkhira', upazila: 'Satkhira Sadar', potentialOutlets: 130, priority: 'High' },
];
