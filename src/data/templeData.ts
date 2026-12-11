export type PageRoute =
  | 'home'
  | 'about-us'
  | 'online-booking'
  | 'booking-cart'
  | 'profile'
  | 'temple-timings'
  | 'administration'
  | 'services'
  | 'festivals'
  | 'gallery'
  | 'contact-us'
  | 'donations';

export interface PoojaService {
  id: string;
  name: string;
  category: 'homams' | 'abhishekams' | 'sevas';
  categoryLabel: string;
  bookingCategory: string;
  price: number | null;
  priceLabel: string;
  description: string;
  icon: string;
  iconStyle: 'primary' | 'tertiary' | 'secondary';
}

export interface BookingPoojaOption {
  id: string;
  name: string;
  categoryLabel: string;
  price: number | null;
  priceLabel: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category:
    | 'Temple Architecture'
    | 'Lord Ayyappan'
    | 'Kodimaram'
    | 'Poojas'
    | 'Mandala Pooja'
    | 'Thiru Uthsavam'
    | 'Annadhanam';
  homeFilterKey: string;
  year: string;
  description: string;
  imageUrl: string;
  alt: string;
  heightClass: string;
}

export interface PoojaBookingRecord {
  referenceId: string;
  poojaName: string;
  priceLabel: string;
  date: string;
  slot: string;
  devoteeName: string;
  phone: string;
  email: string;
  city: string;
  gotra: string;
  nakshatra: string;
  createdAt: string;
}

export interface DonationRecord {
  referenceId: string;
  purpose: string;
  amount: number;
  devoteeName: string;
  phone: string;
  email: string;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const TEMPLE_IMAGES = {
  logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCV38I8nMkrOp7N5m8u_LY9vKO_qJes-0QHvyODD3UbnCohYgbc-cVbETHgFgKnCSsFvT_SLz9D5VEI8FwXzlGH2niBdCvyOCoueGhl_-FqxmNySo4SV5ft0k4nIlrCpC0YTTcutxWKo0YBiVq_DogR2k8tyjD5VHh7hGNd5TwXP-Z1aFx72F6HIslGEQG4nEXuvFjfNC_N1M6VITD-s--nZSHAWCgoDtKh8qKm1WpfI83QTuCZc_5Zfg',
  welcomeModal:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBaj8WxBMcdlERCDLcJj4cG55J7Geqmq95zU6ax55yaYujLk9zFMdn2YaQ1sQzExje_IO71wKvhPH2Ik2RjhlAXTvuQTwKCGiQQU5IGJAkFTHhnGFwm29tg8WmMnp6f4xJsOhj_g2cV2LWKbBKVWnAMZnnoJegpnz9Ug70qjVRD1LzGVq-pzqPXM638sfM4xIdiry8yYMiJLovSCJPsHVVkRXA1lJnkb5n1JIRT1lH6',
  homeHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDs41mquiw32aZ-1V-wrwowyssc6z_MkTGqDItRW-YnuWrAuadnfsjUNvh_lhTfOixR4T0HbqEQLevFuJ_elUj01qjxHYEjlnVvcDsSiZGJ7m8FgHoCeF5KhA5NrdvtRze6tKmJhGv0qAjWc5djMeYRC9-9NHvznlwPy0qmMevfzI5WR4u_LmqIpFRlnNewsGl09xsXOnA7BtA0jU1xOusE9_sb8Rd4xqbe2ayWBPV3',
  kumbabhishegamHome:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDGaVGRjLWkvkmm4DIfoQtRXQCfyQWPk01mVw-T4p_0xdfdZ2obWnnLrwtpmmPpu9NTnftqQcW-5QXAEfEVuJ_oPoeLqM2Fmymw8T_znNVMHw5rxrd_w7fmTa0qv8XUJqKQqoWF6kNwtcQXhz9tiFrYtbJtMUSbx_e9-GcIiUrDIkRH9r_MJo-M20bUKEdoH_GBjcdB2s55F8F8tn3ilXGnDS4ShE5Y6hPfLOhnheoV',
  kodimaramHome:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDffk5WDC1jg03_RY_EQhdS20I3a_7zwGSZEq_dLsizyccAMF0AcSLw_rktiWI6FFkmCQr-rYhduIfubZimNJ7QYBDgcJ09Mg5c-yHmE7hqaHethSVVwRmpdeRgMIRtYH1xT1fZj_4ausjRvpg7KYPtUr3mVA63ux1pY4D8H843afgifICvyl9_0-zZoAznQR0j7qjTuowu7biL1y5CCFOSvQQII0rcmfuEzgjgnxle',
  aboutHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCOrJ50IJDnfqsRNbzXUhk95A-TtcVe2XiJN6MgUYTcnoFV7ATLPh6JXtCZ0zsFlZf3r8XO16QwHPS6RJVRVDvEDckChLY4lLhTdmAjJxTXQB9NeWPCkrU6Mju-JmGdU8PcUwt9BiY-por3ld_IR_86b3X7KY9rxgfeEAK-Hi_81pQToPtXxj0yZkOjdjsqyt1UanUkItuW-W_mgzklMuHcmYWikUtYBA8D67g67tPT',
  aboutCourtyard:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBJdoUXyldPn4kRCs3SYbw7yEJoKs9bbvp-kzaVGubBullVInk93or2LgNjZMHT7SEEjJArmE10k2HivMMLsSyJ0brgLZplxkfVEwPgpFvwpnqflcAMDCrfK0XCu5UKh8Ln7Ye-2dwZg2NuNz2beh4ZUuVb0m0cvX9JAro16xPPqA_bYPsyrVIdUkcwYbW3d7V6vC1WNywD_KDZaiwg1sJLcEJHf0MwfTae_qd_P6Ja',
  adminHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC3DOfGcH0pFNi-Ra5EFIv5wQq5_X1i9wzbWLyhOmKA6AYbx99YrgXfcchwzzLspXNsigalN9dHNz3_TpYIptgff14WnH_OLzz6eO8dncDQdfsgPHEIcPJa_cE44QmZ9EuLiqrD5_U5zF-nVb3U_HPukbw74GYNnoprLe11BVHShVO3hmAvVfUb53GqYUx_vhdYa-vKowR-CrPD7kRkWAvpVAa5CrzBrIy8oqp_bESG',
  adminNilavilakku:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBjukTAWHsn_Y-Ck0VH-sCrtOtUZdayosTDPZDZaJxodw8cCVKgr8PQxUqB-NfOp9LNEopni13mUShRs5ClCbYMNCFGDLMVcsz9kFgwucfxLiEY6nj-sOj2_vD_hDdYzRZwRRfBBcNkLkA9Cf7sW53BjjIp3jHZjI2vBVEQsZetEk0GW-D9ubpEo-9dG40AlAumrwTcvShmTz0I4inR0QX6T0CZsYVdBFp9RmX4TEFq',
  bookingHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD75GRgAPJ23I_yGW71lSg5ahRKx5W6iBqflzKxDzb7lQW_PYcpDBzh_L9EU3WG0i8vO2yD_cQD0qH2inZ8ICrurasVBOsWoaMuHcHTP79feT8wwQy2VBHBvE6LMye7My-fIQXmPGhU510qSQT59DWy3_h415nWf4CcXaCRQTvhzZZCnG_brAf_laYuODgte-BXFwdE4eFPg6A3gmvigu82DMcVH8br7UBPNZ257ikd',
  locationMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDLR_8R3QmoeuiJCPeBGO7qF6SCHYa7GklvWYIN4HQVMrR__R922kIs8baRpBRh5tqzzzTjFBsbdjYA0jNQwd2vk_ygCu7ihaTyEB7NmW31ldupP3gvYALsdS25SfZ_sbSTM6pY0qTHpx9r24C4RMCE0t391MH9YuWholdDMNVBhQgO_NphBr-7tjcGcAD2StNlgXonvLPI5CWcmeYgrZ9pgo9vcU79x1g8-ypyryZz',
  timingsHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAG1I6RQgbiIT-y6nXp1b_HO_vFjfnZa1Ah559DKURYygtlzZpJ0xm881ElC7WzGBEf9sFGW7yQt0N9SRa4WSYcazg7RVPDzzpyAHi4ztWZ-JyDm1iuhpyCbAUytjogmp5YUA3Xm_oIl45IFsVG32X_QSCKjxZW_-U9XA7de0rG3qQrcQCxR4Cj1xTZO-PBzYfV0kjyJaSS6bCdkEeIES5yQGVTuxd6vD2COgFZbzA5',
  timingsMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC8Acd5XuWwrGo-yTi_oNWRx9MgpCf3P6WYlyoXODjXHY1hLvy1C61IATbp5ylZAeIF3kI_u0DL4BmO9P1_n4Axh4bCvudc7voxKWASl2_ne9vGTzr6uJbW-Vwkl1d2NW8BhHNNY21AwkmR7afBqDdMNDMUnUxmVe30I4B6v2393sPfN_oycMbStSrVDekN-ga5BRbfeyWLSqgDcXDO-e5JW1Kp-vHJpAdCuwOoE1SK',
  timingsMandala:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCo9Ii8JaES3cqt4znA6NLj7NrcZ-uBJeqfIHm6s7YuGjA4-ZQPwNW3gUn5MrFxTpJKRHnLqVvMMc3DEoKeeQa9V4z9-PykGF91UJ9-NK4ARqJEZP9jqcLa0FF3Jp2KPIGb3vQtNTzJsmNRIPDx9ZMHgvQt6_7iK_-C4naiUpnqvzaAWEPgwA8K3t2xZdRjXyWjQFRukQIBww2uCf07FdhiTJRBMKLBrXpBni3He6WB',
  timingsMasam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBATGSRodF-tWvv9mXWKkZJBGgJAH6M0zcA3rVZsYEtCBLRv90deveKMUbJSTeGOiMgKVdIjqrW-MRnLHz3WorXqlYbwh7Gp5ueJVgadAWkUmnXG-4DqojY4KMlVy5zb2MkN-6pw8VX99V4Z6h2jJQ_hveE9hFLzyj3aQof-L-Xm0kkO5t72MFiem8sqHAfTtbtYLRPuRlb8fCdiE2mrRFHfzhvntvcsdGExNbqX1iN',
  timingsUthsavam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCNhDMv6j8L_7tvhODaRAjp4QyxszyFDJFRXvw0xvWNpLULEhQi_Rx51p0ZPXC6TWYPzePB73Bz121yOuVFBlbjiyUBLejB8d3tnzbGM2wg3FV_PYvO-WuRW4wC0o60Wuo3fWflHwIDbNXNkkUClP3rSfDhd9CR_L_UUmAW0Q3ehYIgBw5YYofgxrTMDz5bMiRaQfy9rFz2d4tsIYJQuG3uQUzLvtAAni5522qb_Ch0',
  servicesHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDNde35HqYG56q3sO7xAGDg3RUUxNk--bt3aV4FTvFpSJoUpUfsBB9UMSn34LbyEeSX_kkqdAWxe9UpHzwIyXnfkpJi6A9E04ODSqIQP6JvPH5G165pibefijZEk86dujw3jHVixNf_Sa1OZMIhj-TB6LL55et6spnAq6zQPub-EtnmmgHUWDXiRyLAQFT2h207V2Hiyx9XU739nSW8q8PYlSWdRD419xwmI3Ufb9nI',
  festivalsHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCgk-Ehs0Sv5rOPno_MZsY1r7cTM9MfYHvbNZGyxmd2BBbrg14av3sZTrAPABvLAwu2VmwKm_sAJl2kwXDRLLRke6od9x62ECu-zighLsJpOFANxlAQk2mD_UiDIf9fZASjNKsz2MgFIbniyu3uRihvkD37gwUd-YW1PvLW8g3AvkpsLL7XZX7Ar1WBOYTOVR8cQm6P68j-LsfxGnR1zBp3bBkKU3g5pOjDkWquCUrV',
  festivalsUthsavam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB72ssJgRWL_-dpR1-cqKnxtAXLTrMoW_d6Bsew0_nyKbIfoImyA5v59nlnqvJM9nlafsjs28B7s3TRimHnZ7K5XRgDBbxybmv2WlW6MhOxNXJk7VaffEmjcP8eIdfCOgglzrWmw-MYq4DQrMemBMmmVJMUpWlURxYs9jx1MDSDNMWrsa1kku8hzpdBKcCWtL8gFJ4sbP7P3xtt5jTmWlwi6RIsUFGgVNpQpm6JT-Ak',
  festivalsKodimaram:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCLCS58fqb8Rh0ZXEjYa-52mJ7MRGBVXRyPxpKMyEjkoRgmT9g09PR2EmSYgOZusiTspPCoShfIGB8fezgGfZE-dW2o-3_l6J8_BLxDCb4CrffnJKxwSn0BO_1Ciz4svratnSNX2OpJ3nUEjngZcKdmpwqggklQ-OK1Ok55m5dk3eU2taqXOq_bWJq0SzU4CQ6ZmHpZppgVOCX72sI5CyE4ptcDQYfzdo7XxYGyzAxm',
  historyHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDLCAnkymbGhScDw2OQCEZo84QAHaEMdvhuiyD7BGQruspjqFUCDCQqwLlmq3XFUnHBn7VkgXUeVJuOIaLljWV8CAPiXY-hCOcggJg1R0mte7K2yWYVm47-DTngmGI4528oPohrxTHCm8K92Ku74x0vAmOgv7CwT5y2Udy-sjqOVDZC2CJSfxXW7eFLQwZkciG9GQ8ziZ9Atce3e_s30Rl43yWC_XPSQrNP2-mTsXWD',
  historyKumbabhishegam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBHbnXwUXwp0JuKQ-q3mBy1-AuK_7HjiEWNCVhJmpLWbBpGTRrwRMuzpD0nOkyEfE7cleaALNUSQTYMEW65RBwmDqIzKj2aPIq3ECLgAlQ1l2X0GWfIK-uSBQiXuuDIUweZl1EgYS_OSKlzX4Q63UOnP8z9vF8fISt9OeFBMoBkB7CdN9lHmFWvbfaSbTqq_bcrm7UXMw30H4i8OE_B9BHKOGQ-J0EuFs7OjkFeApua',
  historyNalambalam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDY_eBVUmAAYrQh20_nMfL1l8BneMReor2BVG4eflXa4gs5rL3lHMB55eUXBKh1HUJFvcWrIWkhQXMm1bdKiq_GoNT_ux_ZVflscO0uMrZT76T8LvYlBhwe4vWBTIoPzP2vAnMKcURLc1AfWI16-f2VVlGZhwIpP3JA3knFMuRMO6zCf3ANN_4gQqxxeFxeMg2Qyw9dlGunDj1wZLvGAvLs3wYlKtHfjhnE2HoZ07bU',
  historyKodimaram:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA8HulgZWGTKYrOpvAw-cOyO13Llqb1MLR1AgYFXa7_GAVWgj_c3ZpInZXgRxQC9sLniJE-BeiIV3ALOSubDn3PQSFVJEBsqDT6MKVRABCvPVFZYUGEEQj5DScEY8ID07NepWXCWPw32i5Vcmh1AmjVQjyFZId_zyLMyKik1d0Xp-Fasz8DZBmvrjdTHT2skaa97Yzo--VCPocNv7BpSkt2IVO6CzmFFKVHLl_uwEKV',
  donationHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCM77x_l3BqdTG_GXAasnpGjRgo6v4se2IIsxWUtrXJtvnBGMVR27pF_eqaxdEsyKSl-Yvvv5v_75um3xePA94s3u26vvmYYbRMpxxS1bBv5bbmmP5ZOmlqLAp0aiQeJNp886W3NC1yrWLweZUNvBtnJZ7MuJCPnkSQfBN4SCXlMErxV-0YwRHriLekbuK_HMMFggZBy17K-cOHLIzQfZvkLF4lRXCebA1E3nRno62M',
  donationAnnadhanam:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCYHrQbU3f6FTJIyPyT-f0WDRIlKHTEDkDKvAc-iskVEhYoZqIsMDm0PrLzjaqHW00-lpvLMIPE7Yfjkv_GeTTX2jDt9QvjaTq6qPMvWSIYuKfaftRuy_a0yn3wKGdkAPr7Y-P-BxsKSFlhnl6nnz4tFeZ9rz2kzEcEOLU2Y5KNdKoCbw3o10CeaHR_xLnkJIPC_ML8QnC1WHGVvfqzCYnqgCuYybcuoLv7BV8HRfWb',
  contactHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBhesblOmIrukG26AJ1GfsAfIGoblckcvAjA7rTGbCH1Z-eCL19p_hTfDr3BtExVVh4Fptxfbnxkb7QZEQL8jI-hGZiC4VFO4ry_I95sIcmKUbm-YTO-qwYJAnTs1UBNkSRPeJ4e4pUqa8n7h0YxlBKUWjpgOkliJcwtmNG4PuhUlBdEi4Q_qKkrAvpEy0Eg1mlA42bMp-qDhlrTvW2vYQXK9gKuSX2gf6LQQ8PFI4k',
  galleryHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBywxvNnmnFcO9U7mtdK9VLvssMmOJ-yKBVMVcVm_WSL6Vw8jaCT2meDLFp6o4qRs0evh7SBsDHHQJZv7NXQ6YjpZ5O-467B3ypb6PBjCZtNAfVE6vIyYvlvTWLt5O-6DE2JdZRdO1TH_ySwF4bZyIq3kakzI3l1CZC91cHhuD2hIziIHEZz0-MtScyhOTL0syhPD5KrRDFerDZSLTuBJAMTHzpsfymbuIVZGWB91nN',
};

export const POOJA_SERVICES: PoojaService[] = [
  {
    id: 'ganapathy-homam',
    name: 'Ganapathy Homam',
    category: 'homams',
    categoryLabel: 'Homam',
    bookingCategory: 'Morning Homam',
    price: 100,
    priceLabel: '₹100',
    description:
      'Sacred dawn fire ritual invoking Lord Ganesha to remove obstacles and bless new beginnings.',
    icon: 'local_fire_department',
    iconStyle: 'primary',
  },
  {
    id: 'maha-ganapathy-homam',
    name: 'Maha Ganapathy Homam',
    category: 'homams',
    categoryLabel: 'Homam',
    bookingCategory: 'Special Homam',
    price: 500,
    priceLabel: '₹500',
    description:
      'Elaborate Vedic fire offering with Ashtadravya samagri for family welfare, harmony, and success.',
    icon: 'whatshot',
    iconStyle: 'primary',
  },
  {
    id: 'karuka-homam',
    name: 'Karuka Homam',
    category: 'homams',
    categoryLabel: 'Homam',
    bookingCategory: 'Morning Homam',
    price: 100,
    priceLabel: '₹100',
    description:
      'Sacred Durva grass fire offering dedicated to Lord Ganesha for good health, vitality, and longevity.',
    icon: 'eco',
    iconStyle: 'primary',
  },
  {
    id: 'ayush-homam',
    name: 'Ayush Homam',
    category: 'homams',
    categoryLabel: 'Homam',
    bookingCategory: 'Longevity Homam',
    price: 500,
    priceLabel: '₹500',
    description:
      'Vedic longevity ritual performed on birthdays and auspicious nakshatras for well-being and protection.',
    icon: 'favorite',
    iconStyle: 'primary',
  },
  {
    id: 'paal-abhishekam',
    name: 'Paal Abhishekam',
    category: 'abhishekams',
    categoryLabel: 'Abhishekam',
    bookingCategory: 'Sacred Abhishekam',
    price: 150,
    priceLabel: '₹150',
    description:
      'Sacred milk ablution offered to Lord Ayyappa symbolizing purity, peace of mind, and divine grace.',
    icon: 'water_drop',
    iconStyle: 'tertiary',
  },
  {
    id: 'ashta-abhishekam',
    name: 'Ashta Abhishekam',
    category: 'abhishekams',
    categoryLabel: 'Abhishekam',
    bookingCategory: 'Eightfold Abhishekam',
    price: 2000,
    priceLabel: '₹2000',
    description:
      'Eightfold sacred ablution with milk, honey, sandalwood, panchamrutham, and holy waters.',
    icon: 'opacity',
    iconStyle: 'tertiary',
  },
  {
    id: 'thrikala-pooja',
    name: 'Thrikala Pooja',
    category: 'sevas',
    categoryLabel: 'Daily Seva',
    bookingCategory: 'Daily Seva',
    price: 500,
    priceLabel: '₹500',
    description:
      'Complete three-session daily worship (Usha, Uchikala, and Athazha Pooja) offered on your behalf.',
    icon: 'wb_twilight',
    iconStyle: 'secondary',
  },
  {
    id: 'neeranjanam',
    name: 'Neeranjanam',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Sesame Lamp',
    price: 50,
    priceLabel: '₹50',
    description:
      'Lighting sesame oil lamp in coconut halves, especially auspicious on Saturdays for Shani dosha relief.',
    icon: 'brightness_7',
    iconStyle: 'secondary',
  },
  {
    id: 'pushpanjali',
    name: 'Pushpanjali',
    category: 'sevas',
    categoryLabel: 'Daily Seva',
    bookingCategory: 'Floral Offering',
    price: 20,
    priceLabel: '₹20',
    description:
      "Devotional offering of fresh flowers with sacred archana chanting in the devotee's name and nakshatra.",
    icon: 'filter_vintage',
    iconStyle: 'secondary',
  },
  {
    id: 'neyyvilakku',
    name: 'Neyyvilakku',
    category: 'sevas',
    categoryLabel: 'Daily Seva',
    bookingCategory: 'Ghee Lamp Seva',
    price: 50,
    priceLabel: '₹50',
    description:
      'Offering pure cow ghee lamp before the sanctum sanctorum to dispel darkness and invite wisdom.',
    icon: 'light_mode',
    iconStyle: 'secondary',
  },
  {
    id: 'bhagavathi-seva',
    name: 'Bhagavathi Seva',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Evening Seva',
    price: 750,
    priceLabel: '₹750',
    description:
      'Traditional evening Devi worship performed around a decorated nilavilakku for family peace and protection.',
    icon: 'auto_awesome',
    iconStyle: 'secondary',
  },
  {
    id: 'udayasthamana-pooja',
    name: 'Udayasthamana Pooja',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Dawn-to-Dusk Seva',
    price: null,
    priceLabel: 'Contact Temple',
    description:
      'Grand full-day worship from sunrise to sunset encompassing all daily poojas, abhishekams, and deeparadhana.',
    icon: 'sunny',
    iconStyle: 'secondary',
  },
  {
    id: 'pushpabhishekam',
    name: 'Pushpabhishekam',
    category: 'abhishekams',
    categoryLabel: 'Abhishekam',
    bookingCategory: 'Floral Abhishekam',
    price: 5000,
    priceLabel: '₹5000',
    description:
      'Sacred showering of fragrant fresh flowers over the deity accompanied by Vedic mantras.',
    icon: 'local_florist',
    iconStyle: 'tertiary',
  },
  {
    id: 'pattu-charthal',
    name: 'Pattu Charthal',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Silk Vastram',
    price: 750,
    priceLabel: '₹750',
    description:
      'Ceremonial offering of sacred silk vasthram to adorn Lord Ayyappa as a mark of deep devotion.',
    icon: 'checkroom',
    iconStyle: 'secondary',
  },
  {
    id: 'kalabam-charthal',
    name: 'Kalabam Charthal',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Sandalwood Paste',
    price: 500,
    priceLabel: '₹500',
    description:
      'Cooling sandalwood paste alankaram applied to the deity, bringing serenity and divine blessings.',
    icon: 'palette',
    iconStyle: 'secondary',
  },
  {
    id: 'silver-angi-charthal',
    name: 'Silver Angi Charthal',
    category: 'sevas',
    categoryLabel: 'Special Seva',
    bookingCategory: 'Silver Kavacham',
    price: 500,
    priceLabel: '₹500',
    description:
      'Adorning the deity with the sacred silver armour (Velli Angi) during evening deeparadhana.',
    icon: 'shield',
    iconStyle: 'secondary',
  },
];

export const BOOKING_POOJA_OPTIONS: BookingPoojaOption[] = [
  { id: 'ganapathy-homam', name: 'Ganapathy Homam', categoryLabel: 'Morning Homam', price: 100, priceLabel: '₹100' },
  { id: 'neyyabhishekam', name: 'Neyyabhishekam', categoryLabel: 'Sacred Abhishekam', price: null, priceLabel: 'Contact Temple' },
  { id: 'ashtothara-archana', name: 'Ashtothara Archana', categoryLabel: 'Daily Archana', price: null, priceLabel: 'Contact Temple' },
  { id: 'sahasranama-archana', name: 'Sahasranama Archana', categoryLabel: 'Special Archana', price: null, priceLabel: 'Contact Temple' },
  { id: 'pushpanjali', name: 'Pushpanjali', categoryLabel: 'Floral Offering', price: 20, priceLabel: '₹20' },
  { id: 'bhagavathy-seva', name: 'Bhagavathy Seva', categoryLabel: 'Evening Seva', price: 750, priceLabel: '₹750' },
  { id: 'mrityunjaya-homam', name: 'Mrityunjaya Homam', categoryLabel: 'Health & Longevity', price: null, priceLabel: 'Contact Temple' },
  { id: 'sudarshana-homam', name: 'Sudarshana Homam', categoryLabel: 'Protection Homam', price: null, priceLabel: 'Contact Temple' },
  { id: 'navagraha-pooja', name: 'Navagraha Pooja', categoryLabel: 'Planetary Peace', price: null, priceLabel: 'Contact Temple' },
  { id: 'udayasthamana-pooja', name: 'Udayasthamana Pooja', categoryLabel: 'Dawn-to-Dusk Seva', price: null, priceLabel: 'Contact Temple' },
  { id: 'padi-pooja', name: 'Padi Pooja', categoryLabel: '18 Sacred Steps', price: null, priceLabel: 'Contact Temple' },
  { id: 'vilakku-pooja', name: 'Vilakku Pooja', categoryLabel: 'Lamp Worship', price: null, priceLabel: 'Contact Temple' },
  { id: 'annadanam-seva', name: 'Annadanam Seva', categoryLabel: 'Sacred Meal Offering', price: null, priceLabel: 'Contact Temple' },
  { id: 'neeranjanam', name: 'Neeranjanam', categoryLabel: 'Sesame Lamp', price: 50, priceLabel: '₹50' },
  { id: 'kalabhabhishekam', name: 'Kalabhabhishekam', categoryLabel: 'Sandalwood Paste', price: 500, priceLabel: '₹500' },
  { id: 'karthika-deepam-seva', name: 'Karthika Deepam Seva', categoryLabel: 'Festival Lamp', price: null, priceLabel: 'Contact Temple' },
];

export const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
];

export const SACRED_STRUCTURES = [
  {
    num: '01',
    name: 'Ayyappan Srikovil',
    shortDesc: 'Main Sanctum Sanctorum',
    longDesc: 'The main sanctum sanctorum housing Lord Ayyappa in his serene yogic posture.',
  },
  {
    num: '02',
    name: 'Ganapathy Srikovil',
    shortDesc: 'Sub-shrine of Vigneshwara',
    longDesc: 'Dedicated shrine for Lord Maha Ganapathy, the remover of all obstacles.',
  },
  {
    num: '03',
    name: 'Bhagavathy Srikovil',
    shortDesc: 'Sacred Devi Shrine',
    longDesc: 'Sacred sanctum of Devi Bhagavathy, radiating maternal grace and protection.',
  },
  {
    num: '04',
    name: 'Namaskara Mandapam',
    shortDesc: 'Pillared Prostration Hall',
    longDesc: 'Traditional pillared hall facing the Srikovil for prostrations and Vedic chanting.',
  },
  {
    num: '05',
    name: 'Chutramabalam',
    shortDesc: 'Inner Circumambulatory',
    longDesc: 'The outer circumambulatory enclosure surrounding the inner sanctum complex.',
  },
  {
    num: '06',
    name: 'Vallyambalam',
    shortDesc: 'Outer Temple Hall',
    longDesc: 'The grand front entrance hall welcoming devotees into the sacred courtyard.',
  },
  {
    num: '07',
    name: 'Balikalpura',
    shortDesc: 'Main Altar Pavilion',
    longDesc: 'The consecrated altar hall housing the main Balikallu for daily offerings.',
  },
  {
    num: '08',
    name: 'Thadappalli',
    shortDesc: 'Sacred Temple Kitchen',
    longDesc: 'The sacred temple kitchen where Nivedyam and Annadanam are prepared with purity.',
  },
];

export const HISTORY_MILESTONES = [
  {
    year: '1973',
    tag: 'Foundation',
    title: 'Establishment of Bhajana Madam',
    shortDesc:
      'Devotees in C.P.W.D Quarters, K.K. Nagar came together to establish a sacred Bhajana Madam for daily prayers and Mandala-Makaravilakku observances.',
    longDesc:
      'Devout residents of C.P.W.D Quarters, K.K. Nagar came together to establish a humble Bhajana Madam, gathering every evening for Ayyappa bhajans, lamp lighting, and communal prayers.',
    icon: 'local_fire_department',
    highlight: false,
  },
  {
    year: '1991',
    tag: 'Consecration',
    title: 'Panchaloka Vigraha Prathishta',
    shortDesc:
      "The sacred Panchaloka idol of Lord Ayyappan was consecrated with Vedic and Tantric rites, marking a pivotal milestone in the temple's spiritual journey.",
    longDesc:
      'A momentous spiritual milestone as the sacred Panchaloka Vigraha of Lord Ayyappa was consecrated with Vedic rituals, transforming the Bhajana Madam into a permanent sanctum of worship.',
    icon: 'auto_awesome',
    highlight: false,
  },
  {
    year: '10 July 2016',
    shortYear: '2016',
    tag: 'Maha Samprokshanam',
    title: 'Maha Kumbabhishegam',
    shortDesc:
      'Celebrated on 10 July 2016 with grand Vedic rituals, renewing the spiritual vitality of the sanctum and surrounding shrines.',
    longDesc:
      'Following extensive architectural renovation and sanctum expansion, the grand Maha Kumbabhishegam was performed amidst thousands of devotees, renewing the spiritual vitality of the Kshetram.',
    icon: 'water_drop',
    highlight: false,
  },
  {
    year: '9 November 2019',
    shortYear: '2019',
    tag: 'Architectural Dedication',
    title: 'Nalambala Samarpanam',
    shortDesc:
      'Dedicated on 9 November 2019, completing the traditional Kerala Nalambalam architectural enclosure around the main sanctum.',
    longDesc:
      'The traditional Kerala-style Nalambalam—the sacred cloistered courtyard surrounding the Garbhagriha—was dedicated to Lord Ayyappa, completing the authentic temple enclosure.',
    icon: 'account_balance',
    highlight: false,
  },
  {
    year: '22 June 2026',
    shortYear: '2026',
    tag: 'Consecration Milestone',
    title: 'Kodimaram Prathishta',
    shortDesc:
      "The sacred temple flagstaff (Kodimaram) installation on 22 June 2026, crowning the temple's traditional Kerala architecture.",
    longDesc:
      'The sacred consecration of the brass-clad Kodimaram (Dwajasthambam), crafted by master Kerala Silpa Shastra artisans and sthapathis, crowning five decades of temple heritage.',
    icon: 'flag',
    highlight: true,
  },
];

export const THIRU_UTHSAVAM_ELEMENTS = [
  {
    num: '01',
    title: 'Udayasthamana Pooja',
    shortDesc: 'Dawn-to-dusk continuous worship.',
    sub: 'Dawn-to-dusk sacred worship',
    icon: 'wb_twilight',
    detail:
      'Dawn-to-dusk continuous worship featuring Ashtabhishekam, Kalabhabhishekam, and Sahasranama Archana.',
  },
  {
    num: '02',
    title: 'Thirukodiyetram',
    shortDesc: 'Ceremonial flag hoisting inaugurating Uthsavam.',
    sub: 'Sacred flag hoisting ceremony',
    icon: 'flag',
    detail:
      'Auspicious ceremonial flag hoisting on the Kodimaram marking the formal commencement of the seven-day festival.',
  },
  {
    num: '03',
    title: 'Uthsavabali',
    shortDesc: 'Sacred offerings to temple guardian deities.',
    sub: 'Tantric offerings to guardian deities',
    icon: 'local_fire_department',
    detail:
      'Elaborate Tantric bali offerings to the Ashtadikpalakas and temple guardian deities amidst traditional percussion.',
  },
  {
    num: '04',
    title: 'Pallivettai',
    shortDesc: 'Ceremonial royal hunt procession.',
    sub: 'Symbolic royal hunting procession',
    icon: 'celebration',
    detail:
      'The symbolic royal hunting procession of Lord Ayyappa on the sixth evening, accompanied by torches and melam.',
  },
  {
    num: '05',
    title: 'Pallikuruppu',
    shortDesc: 'Sacred awakening with traditional instruments.',
    sub: 'Sacred divine slumber ritual',
    icon: 'bedtime',
    detail:
      'Serene divine slumber ritual following Pallivettai, with gentle hymns and silent reverence inside the sanctum.',
  },
  {
    num: '06',
    title: 'Aarattu',
    shortDesc: 'Concluding holy bath procession of the deity.',
    sub: 'Concluding ceremonial holy bath',
    icon: 'water_drop',
    detail:
      'Ceremonial holy bath of the Utsava Moorthy on the concluding seventh day, followed by Kodiyirakkam.',
  },
  {
    num: '07',
    title: 'Daily Annadhanam',
    shortDesc: 'Sacred community feast served to all devotees.',
    sub: 'Sacred community feast for all',
    icon: 'restaurant',
    detail:
      "Sacred community feast served daily to all visiting devotees, embodying Lord Ayyappa's spirit of equality.",
  },
  {
    num: '08',
    title: 'Devotional Cultural Programmes',
    shortDesc: 'Devotional music, classical dance & discourses.',
    sub: 'Classical music & temple arts',
    icon: 'music_note',
    detail:
      'Evening classical Carnatic concerts, Sopana Sangeetham, Harikatha, and traditional Kerala temple arts.',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'sanctum-ayyappan',
    title: 'Sanctum Sanctorum — Lord Ayyappan',
    category: 'Lord Ayyappan',
    homeFilterKey: 'ayyappan',
    year: '2024',
    description:
      'The presiding deity of Sri Ayyappa Kshetram adorned with fresh jasmine garlands, sandalwood paste, and glowing brass oil lamps inside the Sreekovil.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAArBVvpMbfC_sOza4XUVM8VZrdzxDiXXVrc8qXgRniH_VCvyH4xw6yX0giFLRDCcvtfCS3_immEDKkiatnR8rc3wxzIHA5CUb_cHKrOl4FxPcIsq9UUsKXDwX65O13fmqDSZwD1N_z7CNYMM0TgBIT4SYhZdxXgVVHWaYhOWKoXEiM-qc1pfvEqFnms8ifSYDIqMfksrwvgQf_VpQhoG4tp9UZnXNww47NdUGE36Cn',
    alt: 'Close-up devotional photograph of Lord Ayyappan idol inside a traditional Kerala temple sanctum sanctorum',
    heightClass: 'h-80',
  },
  {
    id: 'nalukettu-courtyard',
    title: 'Nalukettu Courtyard & Gopuram',
    category: 'Temple Architecture',
    homeFilterKey: 'architecture',
    year: '2023',
    description:
      'Traditional Kerala-style sloped terracotta roofs, carved granite pillars, and sunlit stone pathways of the K.K. Nagar temple.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAnSKBqxxy2zMzc7qJ73cW3JybnYiJftEWgwxvMOxAEiI4Omi0u8CNI2iBVsWJnzgzhvc726vqAykXK0MO_lHZL8p3GlcZbF3m0u-_USPQAALt0kFAPQQOO1o_qFBRPoqyMeXlZrIKeWQV3LWdoPQQUgq_TfhmWz9CfxVEmUZxodFexbkNueA3WngpvJhzJETQ604a8FK2um91LXhNln6aknxgy_4iqBvx_E-51-iPi',
    alt: 'Architectural photograph of a traditional Kerala Hindu temple courtyard in morning sunlight',
    heightClass: 'h-64',
  },
  {
    id: 'golden-kodimaram',
    title: 'The Golden Kodimaram',
    category: 'Kodimaram',
    homeFilterKey: 'kodimaram',
    year: '2024',
    description:
      'The towering brass-plated flagstaff standing in solemn majesty at the entrance of the main sanctum.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBUxZgK3h46SKpewBNHgHe704wEvmDSIBqdKhy-Z1ph8GBWVPUKyJCh_X2Cgdll36CBlutq10F_mt-GGAp_RemPYKo3xn2ijmSEPwNPww_K60pyTl999CBWJyZdMVqsr5vaNaREKGlrst5PjJQiKUYNAP7CDxa3yFMAYBtP89uWj5ky1fkW4w4NmPeqYGXy966859xs3ZnnbOopYNR27eWvwas3L-lCSlzYkfO7gEiL',
    alt: 'Low-angle photograph of a tall, gleaming brass-plated temple flagstaff Kodimaram',
    heightClass: 'h-96',
  },
  {
    id: 'usha-pooja-deeparadhana',
    title: 'Usha Pooja & Deeparadhana',
    category: 'Poojas',
    homeFilterKey: 'poojas',
    year: '2024',
    description:
      'Sacred morning camphor aarti and Vedic chanting as devotees gather for the first darshan of the day.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB7TXZ5EaM4YyIMndHzeXuOBwmY0_Q9FgxsURSg2Y-1ao8GK4yVFVabHChwvt16pte3NxnCZlJxTMdAJl_M166S0vOlm5TS77S8ROrA-eAU7_rL0EGgK5o6TuU9bD0GHLk7spr6fzfvW8OYHXLoz0wBdC--Q4d1GO0Pwg7agQGq_F3_nRnJfV-jPiwBt6wLInyxpdW_yPig4LmFgid6-Luf45YK-rsn9cmxCsNyoviw',
    alt: 'Atmospheric photograph of a Hindu temple priest performing morning Deeparadhana',
    heightClass: 'h-72',
  },
  {
    id: 'mandala-pooja-vilakku',
    title: 'Mandala Pooja Vilakku',
    category: 'Mandala Pooja',
    homeFilterKey: 'mandala',
    year: '2023',
    description:
      'Hundreds of brass oil lamps lit across the temple prakaram during the auspicious 41-day Mandala Kalam.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC0OA9preA5ltuiG1jLqv6u1zxGcyXhZahYXjI8z_aMtNyw0ioSXOBjs4TCIiJZluSEyEIP2WbU3A163ngcpY3rO39TMnSINMUw2G9Xx2NC0am-VfF7jM42iXllVYWiZYDd852kE1rs7Otrdi-SFEaPeQJPk-sinwHSLXDddbqeLZAVl8QF_Kk9Uefnx8ABPD9Kul15fTlCbS2WA4nuCPXxUL5UxObiccIPtBSlFu87',
    alt: 'Evening photograph of rows of glowing brass oil lamps Chuttuvilakku during Mandala Pooja',
    heightClass: 'h-64',
  },
  {
    id: 'uthsavam-procession',
    title: 'Thiru Uthsavam Pallivetta Procession',
    category: 'Thiru Uthsavam',
    homeFilterKey: 'uthsavam',
    year: '2024',
    description:
      'Ceremonial procession accompanied by traditional Chenda Melam percussion and ornamental silk parasols.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAU7RJnJsqWgb_4Pvq1uivK6UKv8KWdIh8cEZHR8QNG5ju_ihERBzGwXH__ZufJB4TPNDzcoaobDJCBa1tSR8W01rBcNcMZkUEnNlj2YGRiYB_7AQTRbxcz8Crhrn_B_ntPvzvzy6i-xwNVSZ77RQn6wyl1iHIuuU_veLvIHZvApUY4fkXrjHRnP3wLLAS7wzj7faNo_IeQMhBXM99CeKLzd9JQ611Sghd0jortWnJ8',
    alt: 'Traditional Kerala temple festival procession Thiru Uthsavam at dusk',
    heightClass: 'h-80',
  },
  {
    id: 'annadhanam-seva',
    title: 'Sacred Annadhanam Seva',
    category: 'Annadhanam',
    homeFilterKey: 'annadhanam',
    year: '2024',
    description:
      'Devotees seated in the temple dining hall partaking in traditional banana-leaf Annadhanam prasadam.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBawyR-j7YJ4WdhMRw9ECuinH93Nmq4zPRLlMdVsRIgmNPP3Dx9ob_0213miPXkfUTuTo6hxtlcqvQwwCxS5t-93C0wcGc_k2f47Az_8ZCE1AwYc__vUscs7CsdfAhlWpTcoBTLLHHNLPOZHxn-cZAr2PoWxekppbrKGj84GNS46TCpTeZt4QiwfR5jNTOYHdWafbfP3UAYZGm4PJm65V44PcmhTez0m42Y2gEy8Nws',
    alt: 'Traditional South Indian Annadhanam feast served on fresh green banana leaves',
    heightClass: 'h-64',
  },
  {
    id: 'neyyabhishekam-offering',
    title: 'Neyyabhishekam Offering',
    category: 'Poojas',
    homeFilterKey: 'poojas',
    year: '2023',
    description:
      'The sacred pouring of pure cow ghee over the idol of Lord Ayyappan, a cherished ritual for Sabarimala pilgrims.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAxRlp-37MmE59qHwhQIdwUuTGdOVZy0aauLDjmRRRkYDur2icVoaiuGRyyu2nO4isyjKnVxALvBbqBsNg0akzOOTPLNa1z41lEGeP2nn9RF2TYTyMtqckrtgJwU--h1jc8TWGhvMCjYe-H6seuyBLiVOKemuXDpR8-2hAgAlIvC6TNh6ZVsprcx8HCDVq4e7eLA2VwQMA0yeDo2ocoXxBOWwVVkZJ9xTt1cyBATqP3',
    alt: 'Close-up devotional photograph of Neyyabhishekam ritual inside a Kerala temple',
    heightClass: 'h-72',
  },
  {
    id: 'carved-sopanam-steps',
    title: 'Carved Sopanam Steps',
    category: 'Temple Architecture',
    homeFilterKey: 'architecture',
    year: '2023',
    description:
      'Intricately sculpted granite steps leading up to the main sanctum, flanked by traditional guardian motifs.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDN0KtQWnNXZmEDVnv6164kWKROn8Rh6_yKNQpm_MdU006H69juevI6pNzD7veFhuJ2bmtPV5nf7Th_fu5r27kgYaEoKs4BNrDYTOIz7dw0KtWkJgVYMXGHyB8PhgAMWMiqUUvOCbGsHEZPoaJCr-iYer5Dbjj_dzOwl-2JI1I0HC-BN2UxzLZs2K7yiSW-GPeS73vsNAqjM1sZGXGyHDe4mlZY6zJFdYYpaaERVEFB',
    alt: 'Architectural detail of carved granite Sopanam steps leading to a Kerala temple sanctum',
    heightClass: 'h-64',
  },
];

export const HOME_GALLERY_ITEMS = [
  {
    photoIndex: 1,
    filterKey: 'architecture',
    label: 'Temple Architecture',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB2sC8hFxzjJhaE6RdX4kFV6sA7DUFQ2HV-OLYav70zYXaRz4w4rzB__4QYrCzFMV0ym6nP7nRSGfZuNXVtyFX_2MIw9GcFYBjWmrUzBo2Ev09Z8_j0yNv1LnguKIPltmXCJQgBUqdQ_MDP67tYzhLyGWJb3I5UZWha823Q_FtvML5P0jG5Nnbd2WEDqEg9HbdgjD0-wq490x2oWuLt-_h5AVc7AHfirCl-_GRAfJ_D',
    alt: 'Traditional Kerala Nalambalam temple courtyard with carved granite pillars',
  },
  {
    photoIndex: 0,
    filterKey: 'ayyappan',
    label: 'Lord Ayyappan',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAumGVqjvPNGs7ZgcdxmPobgmcLiuIA8bseJ_NifkRs6Y-8BaGi6XR_UVkI0SWgvtqtggVs2JJMrCNBmNZDONphqZ38eJMKokMe-w00J_1RIAGxgcyElqWMMVxe4XJ8DabGIKcrRpmZE0Z7W_T-yUAa6s0gLgpOHowUtwrwW9DGg0r-mKWIv7sHQzKWPHvq4sUTbstx2K7F7Enfh7RAX9v6C52S7VqTmoLncv6DjlAK',
    alt: 'Sacred Panchaloka idol of Lord Ayyappan adorned with jasmine garlands',
  },
  {
    photoIndex: 2,
    filterKey: 'kodimaram',
    label: 'Kodimaram',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAiSk0lYAbS_PRprjZkX5g2KQi1ZFKagEg2Vw8E4Ct6jV5l-WAkCxifVLPYFeljm_HH6dqrMrZRqvyYXryHD8iVtmvNeHQ6MSgYHMLi-kpgQ26MRIIKIhZd3zUG5M8rp1U-S4_ba0fAPpUfIaSa4k_i8REst79CplUtTo4xbPCkTdmjrD_cimy4rSU1TWZVWWxlbB9cpGIF7boG5xgj11yr4hNl9Uh4qSizWlEncEJ9',
    alt: 'Tall golden brass-clad Kodimaram flagstaff standing before the Kerala temple gopuram',
  },
  {
    photoIndex: 3,
    filterKey: 'poojas',
    label: 'Poojas',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBbxXQdTVB0UN6fiqPtd6ADkBAuFWR81gjqnGGGLLDoSQoIh4-nsMZ-kUMkZr_Wj8bYrGkTH_VG0_CiqVFXsC7sJgmEY0nnfY1BNUfZqz3Nmu-eJiWjY4xWaQq7YEzcHIvZU1X54dulvaovEwwvzQPYKZbUeIENo3Ssr3O5SYtIFI4zQfufERxCuSCzXzcQbi7SoA793lJuVBQyL15UK9C3MwyyBjP2ZAww53LibGrH',
    alt: 'Traditional Kerala temple priest performing Ganapathy Homam',
  },
  {
    photoIndex: 4,
    filterKey: 'mandala',
    label: 'Mandala Pooja',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD8ydus3QNw3wK2ZI8MPlryO3MkkUbBR83xas644DXHwJMoMry6PIff9DVGReUUcf66Adij-3ROBlVT4aIl2O0VyJbRFDuG_p6NJxNPnRqENXCNkA_yRg15MoURRvM_EFLI0jD85XY05-70KcpKbmHDGWb8BLYu2iGyw9l1IRwbi1_mF0oVlGGO7TFPxwfJ4V47a7tWCn8G0ZG_nVv687SmKD1ogOo1jSVp60Gn61A_',
    alt: 'Rows of glowing brass oil lamps during Mandala Pooja evening deeparadhana',
  },
  {
    photoIndex: 5,
    filterKey: 'uthsavam',
    label: 'Thiru Uthsavam',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBOk1xWwX7tJjjqoT9VsQhK6j73eJ8ONNC0mzopLxNVWGbZnywoG25WQTI9Xp9x93fTxbYvPXbHVCD24jUgXJfUeTR1y3ak0Ghk2vKC7V4sqh_kZ8_TkTM2PClJqTFzOFdlypZuhGD_Iz5htc6X0C5cdfFcz30uh4QYNlN_OSZs_y7bO1rU6RfB0yAzvwFpknVI0KkEhpFHyqLTL0lKdJtKnD9YjIeMqcrnhz2ROjGG',
    alt: 'Festive Thiru Uthsavam procession with ceremonial umbrella and chenda melam',
  },
  {
    photoIndex: 6,
    filterKey: 'annadhanam',
    label: 'Annadhanam',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDvKm67gq6Wq3zAyAsZl_BxoEwZvkdb73Nk7Z-efP6o1ZG9cbZT1Cm7OeMpN4HwVYiI0r2JHMqd1Snw4C364iiHcZ3IMNogoKM6yICSXjHRj-1oF2-kvpOLQpwsxEE13rEqaVe3JT_1f0Kx9_Z719suY5wBCSk5IPGnNt6mWJh9Qi7ywvqA4wt8C68ZvQgu9-RFFbPOmn-LS5f87XS3oPoqr_RdTk4N7C9ObZv8ACbI',
    alt: 'Devotees seated enjoying traditional Annadhanam served on green banana leaves',
  },
];

export const TEMPLE_NEWS = [
  {
    id: 'mandala-season-2026',
    date: '16 Nov 2026 – 14 Jan 2027',
    category: 'Sacred Season',
    title: 'Mandala-Makaravilakku 41-Day Vratham & Special Poojas',
    summary:
      'Daily dawn Ganapathy Homam at 5:15 AM, Neyyabhishekam for Irumudi devotees, evening Deeparadhana at 6:30 PM, and daily Annadhanam prasadam throughout the Mandala Kalam.',
    actionLabel: 'Book Mandala Seva',
    targetRoute: 'online-booking' as PageRoute,
    highlight: true,
  },
  {
    id: 'kodimaram-milestone',
    date: '22 June 2026',
    category: 'Kshetra Milestone',
    title: 'Kodimaram Prathishta Consecration Milestone',
    summary:
      'The newly crafted teakwood and brass-clad Kodimaram (Dwajasthambam), built in accordance with Kerala Silpa Shastra, stands consecrated before the sanctum.',
    actionLabel: 'View Temple History',
    targetRoute: 'temple-history' as PageRoute,
    highlight: false,
  },
  {
    id: 'monthly-bhajanai',
    date: 'Every Saturday & Uthram Star',
    category: 'Community Seva',
    title: 'Monthly Uthram Star Laksharchana & Ayyappa Bhajanai',
    summary:
      'Congregational Sahasranama Japam and devotional bhajans continue the 1973 Bhajana Madam heritage in C.P.W.D Quarters, K.K. Nagar.',
    actionLabel: 'Contact Temple Office',
    targetRoute: 'contact-us' as PageRoute,
    highlight: false,
  },
  {
    id: 'annadanam-endowment',
    date: 'Ongoing Seva',
    category: 'Annadanam Trust',
    title: 'Daily Annadhanam & Nithya Pooja Endowment Contributions Open',
    summary:
      'Devotees may sponsor daily Annadhanam meals or Nithya Pooja items through our dedicated Offerings desk or online contribution form.',
    actionLabel: 'Support Annadanam',
    targetRoute: 'donations' as PageRoute,
    highlight: false,
  },
];

export const MORNING_TIMINGS = [
  { time: '4:00 AM', label: 'Palli Unarthal' },
  { time: '4:30 AM', label: 'Temple Opens' },
  { time: '5:15 AM', label: 'Ganapathy Homam Starts' },
  { time: '5:30 AM', label: 'Abhishekam' },
  { time: '7:00 AM', label: 'Usha Pooja' },
  { time: '7:15 AM', label: 'Sreebali' },
  { time: '10:30 AM', label: 'Ucha Pooja' },
  { time: '10:45 AM', label: 'Sreebali' },
  { time: '11:00 AM', label: 'Temple Closes' },
];

export const EVENING_TIMINGS = [
  { time: '5:00 PM', label: 'Temple Reopens' },
  { time: '6:30 PM', label: 'Deeparadhana' },
  { time: '8:30 PM', label: 'Athazha Pooja' },
  { time: '8:45 PM', label: 'Sreebali' },
  { time: '9:00 PM', label: 'Temple Closes' },
];
