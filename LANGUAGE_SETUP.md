# Multi-Language Support Implementation

## 🎯 Overview
Sistem multi-bahasa (Indonesia/English) telah diimplementasikan untuk landing page portfolio dan assistance page dengan toggle bahasa yang mudah diakses.

## 📁 Files Created/Modified

### New Files:
1. **`src/context/LanguageContext.tsx`**
   - React Context untuk manajemen bahasa global
   - Menyimpan preferensi bahasa di localStorage
   - Hook `useLanguage()` untuk akses di semua komponen

2. **`src/services/translations.ts`**
   - Semua string untuk kedua bahasa (ID & EN)
   - Terstruktur dengan nested keys: `assistance.heroTitle`, `nav.beranda`, dll
   - Fungsi `getTranslation(language, key)` untuk lookup

3. **`src/components/LanguageToggle.tsx`**
   - Komponen toggle bahasa reusable (optional, belum digunakan)

### Modified Files:
1. **`src/App.tsx`**
   - Membungkus app dengan `<LanguageProvider>`

2. **`src/components/portfolio/Nav.tsx`** (Portfolio Navbar)
   - Menggunakan `useLanguage()` hook untuk mendapatkan label navigasi
   - Language toggle dengan Globe icon di desktop
   - Language toggle di mobile menu
   - Responsive dan konsisten dengan floating pill design

3. **`src/pages/HomePage.tsx`**
   - Gate screen sekarang multi-bahasa
   - Toggle tidak ditampilkan di halaman ini (hanya di navbar portfolio)

4. **`src/pages/AssistancePage.tsx`** (Completely rewritten)
   - Floating pill navbar dengan language toggle
   - Semua section menggunakan translations
   - Language toggle di desktop & mobile
   - WhatsApp message disesuaikan dengan bahasa

## 🌐 Language Support

### Indonesian (ID)
- Default language
- Semua text dalam Bahasa Indonesia

### English (EN)
- Complete English translations
- Professional English copy

## 🎛️ How to Use

### For Developers:
```tsx
import { useLanguage } from '@/context/LanguageContext'

function MyComponent() {
  const { language, setLanguage, t } = useLanguage()
  
  // Get translated text
  const homeText = t('nav.beranda')  // atau 'Home' di EN
  
  // Change language
  setLanguage('en')  // atau 'id'
}
```

### Adding New Translations:
1. Buka `src/services/translations.ts`
2. Tambahkan key di object `translations.id` dan `translations.en`
3. Gunakan di komponen dengan `t('path.to.key')`

## 🎨 Toggle UI

### Desktop (Navbar)
- Globe icon + language code (ID/EN)
- Click to toggle between languages
- Smooth transition dengan hover effect

### Mobile (Navbar Menu)
- Globe icon + "English" / "Indonesia" text
- Full button dengan hover effect
- Closes menu after selection

## 💾 Persistence
- Preferensi bahasa disimpan di `localStorage`
- Auto-restore saat page refresh
- Default ke "id" jika belum ada preferensi

## 📋 Translation Keys Structure

```
translations
├── id
│   ├── nav (navbar links)
│   └── assistance (semua text assistance page)
└── en
    ├── nav
    └── assistance
```

## ✅ Tested Features
- ✓ Build berhasil tanpa error
- ✓ Language persistence di localStorage
- ✓ Toggle working di navbar
- ✓ Responsive di mobile & desktop
- ✓ Floating pill design tetap konsisten
- ✓ WhatsApp message dynamic sesuai bahasa

## 🚀 Next Steps (Optional)
1. Add more pages untuk translation (Projects, Feed, dll)
2. Add language selector di footer
3. Implement language-specific URL slugs (e.g., /id/assistance)
4. Add RTL support jika diperlukan untuk bahasa tertentu
