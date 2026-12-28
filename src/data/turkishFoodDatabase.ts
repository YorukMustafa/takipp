export type FoodCategory =
  | 'ana_yemek'
  | 'corba'
  | 'pilav_hamur'
  | 'kahvalti'
  | 'meyve_kuruyemis'
  | 'abur_cubur'
  | 'icecek';

export interface FoodDatasetItem {
  id: string;
  name: string;
  category: FoodCategory;
  kcalPer100g: number;
  proteinPer100g: number;
  portionLabel: string;
  portionGrams: number;
  isJunk?: boolean;
  aliases?: string;
}

export const FOOD_CATEGORY_LABELS: Record<FoodCategory | 'all', string> = {
  all: 'Tümü',
  ana_yemek: 'Ana Yemek',
  corba: 'Çorba',
  pilav_hamur: 'Pilav & Hamur',
  kahvalti: 'Kahvaltı & Süt',
  meyve_kuruyemis: 'Meyve & Kuruyemiş',
  abur_cubur: 'Abur Cubur & Tatlı',
  icecek: 'İçecek',
};

export function normalizeTurkish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

export const TURKISH_FOOD_DATABASE: FoodDatasetItem[] = [
  // ================= ÇORBALAR =================
  { id: 'c_mercimek', name: 'Mercimek Çorbası', category: 'corba', kcalPer100g: 56, proteinPer100g: 3.1, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_ezogelin', name: 'Ezogelin Çorbası', category: 'corba', kcalPer100g: 58, proteinPer100g: 2.9, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_yayla', name: 'Yayla Çorbası', category: 'corba', kcalPer100g: 52, proteinPer100g: 2.1, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_tarhana', name: 'Tarhana Çorbası', category: 'corba', kcalPer100g: 60, proteinPer100g: 2.4, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_domates', name: 'Domates Çorbası', category: 'corba', kcalPer100g: 48, proteinPer100g: 1.4, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_tavuksuyu', name: 'Tavuk Suyu Şehriye Çorbası', category: 'corba', kcalPer100g: 54, proteinPer100g: 3.8, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_iskembe', name: 'İşkembe Çorbası', category: 'corba', kcalPer100g: 78, proteinPer100g: 7.5, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_kellepaca', name: 'Kelle Paça Çorbası', category: 'corba', kcalPer100g: 95, proteinPer100g: 8.4, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_mantar', name: 'Kremalı Mantar Çorbası', category: 'corba', kcalPer100g: 68, proteinPer100g: 2.0, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_brokoli', name: 'Brokoli Çorbası', category: 'corba', kcalPer100g: 46, proteinPer100g: 2.2, portionLabel: '1 kase', portionGrams: 250 },
  { id: 'c_sehriye', name: 'Tel Şehriye Çorbası', category: 'corba', kcalPer100g: 50, proteinPer100g: 1.6, portionLabel: '1 kase', portionGrams: 250 },

  // ================= ANA YEMEKLER (ET / TAVUK / BALIK / SEBZE / BAKLİYAT) =================
  { id: 'a_tavuk_gogus_izgara', name: 'Izgara Tavuk Göğsü', category: 'ana_yemek', kcalPer100g: 165, proteinPer100g: 31.0, portionLabel: '1 porsiyon', portionGrams: 180 },
  { id: 'a_tavuk_gogus_cig', name: 'Tavuk Göğsü (Çiğ)', category: 'ana_yemek', kcalPer100g: 110, proteinPer100g: 22.0, portionLabel: '1 porsiyon', portionGrams: 200 },
  { id: 'a_tavuk_sote', name: 'Tavuk Sote', category: 'ana_yemek', kcalPer100g: 138, proteinPer100g: 15.5, portionLabel: '1 tabak', portionGrams: 220 },
  { id: 'a_tavuk_haslama', name: 'Tavuk Haşlama', category: 'ana_yemek', kcalPer100g: 145, proteinPer100g: 20.0, portionLabel: '1 tabak', portionGrams: 220 },
  { id: 'a_tavuk_sis', name: 'Tavuk Şiş', category: 'ana_yemek', kcalPer100g: 170, proteinPer100g: 26.0, portionLabel: '1 porsiyon', portionGrams: 180 },
  { id: 'a_tavuk_but', name: 'Fırın Tavuk Baget / But', category: 'ana_yemek', kcalPer100g: 195, proteinPer100g: 23.0, portionLabel: '1 adet', portionGrams: 140 },
  { id: 'a_tavuk_kanat', name: 'Izgara Tavuk Kanat', category: 'ana_yemek', kcalPer100g: 240, proteinPer100g: 22.0, portionLabel: '1 porsiyon (6 adet)', portionGrams: 200 },
  { id: 'a_tavuk_doner', name: 'Tavuk Döner (Sade)', category: 'ana_yemek', kcalPer100g: 185, proteinPer100g: 22.0, portionLabel: '1 porsiyon', portionGrams: 150 },
  { id: 'a_tavuk_doner_durum', name: 'Tavuk Döner Dürüm', category: 'ana_yemek', kcalPer100g: 215, proteinPer100g: 12.5, portionLabel: '1 dürüm', portionGrams: 250 },
  { id: 'a_et_doner', name: 'Et Döner (Sade)', category: 'ana_yemek', kcalPer100g: 245, proteinPer100g: 21.0, portionLabel: '1 porsiyon', portionGrams: 150 },
  { id: 'a_et_doner_durum', name: 'Et Döner Dürüm', category: 'ana_yemek', kcalPer100g: 240, proteinPer100g: 13.0, portionLabel: '1 dürüm', portionGrams: 250 },
  { id: 'a_iskender', name: 'İskender Kebap', category: 'ana_yemek', kcalPer100g: 210, proteinPer100g: 11.5, portionLabel: '1 porsiyon', portionGrams: 380 },
  { id: 'a_adana', name: 'Adana / Urfa Kebap (Sade)', category: 'ana_yemek', kcalPer100g: 260, proteinPer100g: 18.0, portionLabel: '1 porsiyon', portionGrams: 180 },
  { id: 'a_kofte_izgara', name: 'Izgara Köfte', category: 'ana_yemek', kcalPer100g: 235, proteinPer100g: 18.5, portionLabel: '1 porsiyon (5 adet)', portionGrams: 160 },
  { id: 'a_izmir_kofte', name: 'İzmir Köfte', category: 'ana_yemek', kcalPer100g: 145, proteinPer100g: 9.0, portionLabel: '1 tabak', portionGrams: 260 },
  { id: 'a_sulu_kofte', name: 'Sulu Köfte', category: 'ana_yemek', kcalPer100g: 112, proteinPer100g: 7.5, portionLabel: '1 tabak', portionGrams: 260 },
  { id: 'a_kadinbudu', name: 'Kadınbudu Köfte', category: 'ana_yemek', kcalPer100g: 225, proteinPer100g: 12.0, portionLabel: '2 adet', portionGrams: 160 },
  { id: 'a_dana_biftek', name: 'Izgara Dana Biftek', category: 'ana_yemek', kcalPer100g: 215, proteinPer100g: 27.0, portionLabel: '1 porsiyon', portionGrams: 180 },
  { id: 'a_dana_kavurma', name: 'Dana Kavurma', category: 'ana_yemek', kcalPer100g: 290, proteinPer100g: 24.0, portionLabel: '1 porsiyon', portionGrams: 150 },
  { id: 'a_et_sote', name: 'Et Sote / Tas Kebabı', category: 'ana_yemek', kcalPer100g: 165, proteinPer100g: 15.0, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_kuzu_pirzola', name: 'Izgara Kuzu Pirzola', category: 'ana_yemek', kcalPer100g: 280, proteinPer100g: 23.0, portionLabel: '1 porsiyon', portionGrams: 180 },
  { id: 'a_karniyarik', name: 'Karnıyarık', category: 'ana_yemek', kcalPer100g: 135, proteinPer100g: 6.5, portionLabel: '1 adet', portionGrams: 220 },
  { id: 'a_musakka', name: 'Patlıcan Musakka', category: 'ana_yemek', kcalPer100g: 125, proteinPer100g: 6.2, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_somon', name: 'Izgara Somon', category: 'ana_yemek', kcalPer100g: 208, proteinPer100g: 20.5, portionLabel: '1 fileto', portionGrams: 180 },
  { id: 'a_levrek', name: 'Izgara Levrek / Çupra', category: 'ana_yemek', kcalPer100g: 128, proteinPer100g: 22.0, portionLabel: '1 adet', portionGrams: 220 },
  { id: 'a_hamsi', name: 'Hamsi Tava', category: 'ana_yemek', kcalPer100g: 245, proteinPer100g: 18.0, portionLabel: '1 porsiyon', portionGrams: 200 },
  { id: 'a_ton_baligi', name: 'Ton Balığı (Süzülmüş)', category: 'ana_yemek', kcalPer100g: 150, proteinPer100g: 25.0, portionLabel: '1 küçük konserve', portionGrams: 104 },
  { id: 'a_kuru_fasulye', name: 'Kuru Fasulye (Etli/Sade)', category: 'ana_yemek', kcalPer100g: 122, proteinPer100g: 6.8, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_nohut', name: 'Nohut Yemeği', category: 'ana_yemek', kcalPer100g: 132, proteinPer100g: 6.5, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_yesil_mercimek', name: 'Yeşil Mercimek Yemeği', category: 'ana_yemek', kcalPer100g: 110, proteinPer100g: 7.0, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_barbunya', name: 'Barbunya Pilaki', category: 'ana_yemek', kcalPer100g: 128, proteinPer100g: 6.2, portionLabel: '1 tabak', portionGrams: 220 },
  { id: 'a_taze_fasulye', name: 'Zeytinyağlı Taze Fasulye', category: 'ana_yemek', kcalPer100g: 62, proteinPer100g: 2.0, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_ispanak', name: 'Ispanak Yemeği', category: 'ana_yemek', kcalPer100g: 58, proteinPer100g: 2.8, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_bezelye', name: 'Bezelye Yemeği', category: 'ana_yemek', kcalPer100g: 88, proteinPer100g: 4.5, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_turlu', name: 'Sebze Türlüsü', category: 'ana_yemek', kcalPer100g: 74, proteinPer100g: 2.5, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_kabak', name: 'Kabak Yemeği', category: 'ana_yemek', kcalPer100g: 55, proteinPer100g: 1.8, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_pirasa', name: 'Zeytinyağlı Pırasa', category: 'ana_yemek', kcalPer100g: 65, proteinPer100g: 1.5, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'a_biber_dolma', name: 'Zeytinyağlı Biber Dolması', category: 'ana_yemek', kcalPer100g: 120, proteinPer100g: 3.0, portionLabel: '2 adet', portionGrams: 200 },
  { id: 'a_yaprak_sarma', name: 'Yaprak Sarma', category: 'ana_yemek', kcalPer100g: 145, proteinPer100g: 3.5, portionLabel: '1 tabak (6 adet)', portionGrams: 180 },
  { id: 'a_patates_oturtma', name: 'Kıymalı Patates Oturtma', category: 'ana_yemek', kcalPer100g: 132, proteinPer100g: 6.8, portionLabel: '1 tabak', portionGrams: 250 },
  { id: 'a_mucver', name: 'Kabak Mücver', category: 'ana_yemek', kcalPer100g: 180, proteinPer100g: 5.5, portionLabel: '2 adet', portionGrams: 140 },
  { id: 'a_patates_kizartmasi', name: 'Patates Kızartması', category: 'ana_yemek', kcalPer100g: 312, proteinPer100g: 3.4, portionLabel: '1 orta boy', portionGrams: 150, isJunk: true },
  { id: 'a_haslanmis_patates', name: 'Haşlanmış Patates', category: 'ana_yemek', kcalPer100g: 87, proteinPer100g: 1.9, portionLabel: '1 büyük adet', portionGrams: 200 },
  { id: 'a_kyk_aksam_et', name: 'KYK Akşam Menüsü (Et/Tavuk)', category: 'ana_yemek', kcalPer100g: 158, proteinPer100g: 5.8, portionLabel: '1 tepsi', portionGrams: 600 },
  { id: 'a_kyk_aksam_sebze', name: 'KYK Akşam Menüsü (Sebze/Bakliyat)', category: 'ana_yemek', kcalPer100g: 133, proteinPer100g: 3.0, portionLabel: '1 tepsi', portionGrams: 600 },

  // ================= PİLAV, MAKARNA & HAMUR İŞLERİ =================
  { id: 'p_pirinc_pilav', name: 'Pirinç Pilavı (Tereyağlı)', category: 'pilav_hamur', kcalPer100g: 168, proteinPer100g: 3.0, portionLabel: '1 tabak', portionGrams: 200 },
  { id: 'p_haslanmis_pirinc', name: 'Yağsız Haşlanmış Pirinç', category: 'pilav_hamur', kcalPer100g: 130, proteinPer100g: 2.7, portionLabel: '1 tabak', portionGrams: 200 },
  { id: 'p_bulgur_pilav', name: 'Bulgur Pilavı', category: 'pilav_hamur', kcalPer100g: 145, proteinPer100g: 4.2, portionLabel: '1 tabak', portionGrams: 200 },
  { id: 'p_tavuklu_pilav', name: 'Tavuklu Pilav', category: 'pilav_hamur', kcalPer100g: 162, proteinPer100g: 9.5, portionLabel: '1 porsiyon', portionGrams: 300 },
  { id: 'p_nohutlu_pilav', name: 'Nohutlu Pilav', category: 'pilav_hamur', kcalPer100g: 165, proteinPer100g: 4.8, portionLabel: '1 porsiyon', portionGrams: 280 },
  { id: 'p_makarna_sade', name: 'Haşlanmış Makarna (Sade)', category: 'pilav_hamur', kcalPer100g: 155, proteinPer100g: 5.5, portionLabel: '1 tabak', portionGrams: 220 },
  { id: 'p_makarna_salcali', name: 'Salçalı Makarna', category: 'pilav_hamur', kcalPer100g: 168, proteinPer100g: 5.2, portionLabel: '1 tabak', portionGrams: 240 },
  { id: 'p_makarna_kiymali', name: 'Kıymalı Makarna', category: 'pilav_hamur', kcalPer100g: 185, proteinPer100g: 9.2, portionLabel: '1 tabak', portionGrams: 260 },
  { id: 'p_makarna_kremali_tavuk', name: 'Kremalı Tavuklu Makarna', category: 'pilav_hamur', kcalPer100g: 205, proteinPer100g: 11.5, portionLabel: '1 tabak', portionGrams: 280 },
  { id: 'p_manti', name: 'Mantı (Yoğurtlu & Soslu)', category: 'pilav_hamur', kcalPer100g: 195, proteinPer100g: 8.5, portionLabel: '1 tabak', portionGrams: 280 },
  { id: 'p_lahmacun', name: 'Lahmacun', category: 'pilav_hamur', kcalPer100g: 235, proteinPer100g: 10.5, portionLabel: '1 adet', portionGrams: 130 },
  { id: 'p_pide_kiymali', name: 'Kıymalı Pide', category: 'pilav_hamur', kcalPer100g: 265, proteinPer100g: 12.0, portionLabel: '1 porsiyon', portionGrams: 260 },
  { id: 'p_pide_kasarli', name: 'Kaşarlı Pide', category: 'pilav_hamur', kcalPer100g: 285, proteinPer100g: 11.5, portionLabel: '1 porsiyon', portionGrams: 250 },
  { id: 'p_pide_kusbasi', name: 'Kuşbaşılı Kaşarlı Pide', category: 'pilav_hamur', kcalPer100g: 270, proteinPer100g: 14.5, portionLabel: '1 porsiyon', portionGrams: 280 },
  { id: 'p_pizza_karisik', name: 'Karışık Pizza', category: 'pilav_hamur', kcalPer100g: 266, proteinPer100g: 11.5, portionLabel: '1 dilim', portionGrams: 115, isJunk: true },
  { id: 'p_pizza_margarita', name: 'Margarita Pizza', category: 'pilav_hamur', kcalPer100g: 248, proteinPer100g: 10.5, portionLabel: '1 dilim', portionGrams: 110, isJunk: true },
  { id: 'p_hamburger', name: 'Hamburger', category: 'pilav_hamur', kcalPer100g: 260, proteinPer100g: 13.5, portionLabel: '1 adet', portionGrams: 210, isJunk: true },
  { id: 'p_cheeseburger', name: 'Cheeseburger', category: 'pilav_hamur', kcalPer100g: 280, proteinPer100g: 14.5, portionLabel: '1 adet', portionGrams: 220, isJunk: true },
  { id: 'p_tavuk_burger', name: 'Tavuk Burger', category: 'pilav_hamur', kcalPer100g: 255, proteinPer100g: 12.5, portionLabel: '1 adet', portionGrams: 200, isJunk: true },
  { id: 'p_cig_kofte_durum', name: 'Çiğ Köfte Dürüm', category: 'pilav_hamur', kcalPer100g: 190, proteinPer100g: 5.0, portionLabel: '1 dürüm', portionGrams: 220 },
  { id: 'p_tantuni', name: 'Et / Tavuk Tantuni Dürüm', category: 'pilav_hamur', kcalPer100g: 230, proteinPer100g: 13.5, portionLabel: '1 dürüm', portionGrams: 220 },
  { id: 'p_kokorec', name: 'Yarım Ekmek Kokoreç', category: 'pilav_hamur', kcalPer100g: 250, proteinPer100g: 13.0, portionLabel: '1 yarım ekmek', portionGrams: 220 },
  { id: 'p_kumpir', name: 'Karışık Kumpir', category: 'pilav_hamur', kcalPer100g: 165, proteinPer100g: 4.8, portionLabel: '1 adet', portionGrams: 450, isJunk: true },
  { id: 'p_su_boregi', name: 'Peynirli Su Böreği', category: 'pilav_hamur', kcalPer100g: 275, proteinPer100g: 10.5, portionLabel: '1 dilim', portionGrams: 130 },
  { id: 'p_sigara_boregi', name: 'Sigara Böreği (Peynirli)', category: 'pilav_hamur', kcalPer100g: 310, proteinPer100g: 9.5, portionLabel: '3 adet', portionGrams: 90 },
  { id: 'p_gozleme', name: 'Peynirli / Patatesli Gözleme', category: 'pilav_hamur', kcalPer100g: 245, proteinPer100g: 8.5, portionLabel: '1 adet', portionGrams: 220 },
  { id: 'p_simit', name: 'Susamlı Simit', category: 'pilav_hamur', kcalPer100g: 315, proteinPer100g: 9.5, portionLabel: '1 adet', portionGrams: 100 },
  { id: 'p_pogaca', name: 'Peynirli / Sade Poğaça', category: 'pilav_hamur', kcalPer100g: 340, proteinPer100g: 8.0, portionLabel: '1 adet', portionGrams: 85, isJunk: true },
  { id: 'p_acma', name: 'Açma', category: 'pilav_hamur', kcalPer100g: 365, proteinPer100g: 7.5, portionLabel: '1 adet', portionGrams: 95, isJunk: true },
  { id: 'p_beyaz_ekmek', name: 'Beyaz Ekmek', category: 'pilav_hamur', kcalPer100g: 265, proteinPer100g: 8.5, portionLabel: '1 dilim', portionGrams: 30 },
  { id: 'p_tam_bugday', name: 'Tam Buğday Ekmeği', category: 'pilav_hamur', kcalPer100g: 245, proteinPer100g: 9.5, portionLabel: '1 dilim', portionGrams: 35 },
  { id: 'p_lavas', name: 'Lavaş Ekmeği', category: 'pilav_hamur', kcalPer100g: 280, proteinPer100g: 8.5, portionLabel: '1 adet', portionGrams: 70 },

  // ================= KAHVALTILIK & SÜT ÜRÜNLERİ =================
  { id: 'k_yumurta_haslanmis', name: 'Haşlanmış Yumurta', category: 'kahvalti', kcalPer100g: 143, proteinPer100g: 12.6, portionLabel: '1 adet', portionGrams: 55 },
  { id: 'k_sahanda_yumurta', name: 'Sahanda Yumurta (2 Adet)', category: 'kahvalti', kcalPer100g: 190, proteinPer100g: 12.5, portionLabel: '1 porsiyon', portionGrams: 120 },
  { id: 'k_menemen', name: 'Menemen', category: 'kahvalti', kcalPer100g: 118, proteinPer100g: 6.5, portionLabel: '1 porsiyon', portionGrams: 220 },
  { id: 'k_omlet_peynirli', name: 'Peynirli Omlet (2 Yumurta)', category: 'kahvalti', kcalPer100g: 185, proteinPer100g: 13.5, portionLabel: '1 porsiyon', portionGrams: 160 },
  { id: 'k_sucuklu_yumurta', name: 'Sucuklu Yumurta', category: 'kahvalti', kcalPer100g: 235, proteinPer100g: 14.5, portionLabel: '1 porsiyon', portionGrams: 170 },
  { id: 'k_tost_kasarli', name: 'Kaşarlı Tost', category: 'kahvalti', kcalPer100g: 285, proteinPer100g: 12.5, portionLabel: '1 adet', portionGrams: 130 },
  { id: 'k_tost_karisik', name: 'Karışık Tost (Kaşar + Sucuk)', category: 'kahvalti', kcalPer100g: 305, proteinPer100g: 13.5, portionLabel: '1 adet', portionGrams: 150 },
  { id: 'k_beyaz_peynir', name: 'Beyaz Peynir', category: 'kahvalti', kcalPer100g: 265, proteinPer100g: 17.5, portionLabel: '1 dilim', portionGrams: 35 },
  { id: 'k_kasar_peynir', name: 'Kaşar Peyniri', category: 'kahvalti', kcalPer100g: 355, proteinPer100g: 25.0, portionLabel: '1 dilim', portionGrams: 30 },
  { id: 'k_lor_peynir', name: 'Lor Peyniri', category: 'kahvalti', kcalPer100g: 155, proteinPer100g: 19.0, portionLabel: '1 kase / 100g', portionGrams: 100 },
  { id: 'k_labne', name: 'Labne Peynir', category: 'kahvalti', kcalPer100g: 215, proteinPer100g: 6.5, portionLabel: '1 yemek kaşığı', portionGrams: 25 },
  { id: 'k_siyah_zeytin', name: 'Siyah Zeytin', category: 'kahvalti', kcalPer100g: 175, proteinPer100g: 1.5, portionLabel: '8 adet', portionGrams: 32 },
  { id: 'k_yesil_zeytin', name: 'Yeşil Zeytin', category: 'kahvalti', kcalPer100g: 145, proteinPer100g: 1.2, portionLabel: '8 adet', portionGrams: 32 },
  { id: 'k_tereyagi', name: 'Tereyağı', category: 'kahvalti', kcalPer100g: 717, proteinPer100g: 0.9, portionLabel: '1 tatlı kaşığı', portionGrams: 10 },
  { id: 'k_bal', name: 'Bal', category: 'kahvalti', kcalPer100g: 304, proteinPer100g: 0.3, portionLabel: '1 yemek kaşığı', portionGrams: 20 },
  { id: 'k_recel', name: 'Reçel', category: 'kahvalti', kcalPer100g: 278, proteinPer100g: 0.4, portionLabel: '1 yemek kaşığı', portionGrams: 20, isJunk: true },
  { id: 'k_tahin_pekmez', name: 'Tahin Pekmez Karışımı', category: 'kahvalti', kcalPer100g: 445, proteinPer100g: 9.0, portionLabel: '2 yemek kaşığı', portionGrams: 40 },
  { id: 'k_fistik_ezmesi', name: 'Fıstık Ezmesi (Şekersiz)', category: 'kahvalti', kcalPer100g: 590, proteinPer100g: 25.0, portionLabel: '1 yemek kaşığı', portionGrams: 20 },
  { id: 'k_nutella', name: 'Kakaolu Fındık Kreması (Nutella)', category: 'kahvalti', kcalPer100g: 539, proteinPer100g: 6.3, portionLabel: '1 yemek kaşığı', portionGrams: 20, isJunk: true },
  { id: 'k_sut_tam', name: 'Tam Yağlı Süt', category: 'kahvalti', kcalPer100g: 62, proteinPer100g: 3.2, portionLabel: '1 su bardağı', portionGrams: 200 },
  { id: 'k_sut_yarim', name: 'Yarım Yağlı Süt', category: 'kahvalti', kcalPer100g: 47, proteinPer100g: 3.3, portionLabel: '1 su bardağı', portionGrams: 200 },
  { id: 'k_protein_sut', name: 'Proteinli Süt (500ml)', category: 'kahvalti', kcalPer100g: 58, proteinPer100g: 6.0, portionLabel: '1 şişe (500ml)', portionGrams: 500 },
  { id: 'k_yogurt', name: 'Yoğurt (Tam Yağlı)', category: 'kahvalti', kcalPer100g: 66, proteinPer100g: 3.8, portionLabel: '1 kase', portionGrams: 200 },
  { id: 'k_suzme_yogurt', name: 'Süzme Yoğurt', category: 'kahvalti', kcalPer100g: 115, proteinPer100g: 7.5, portionLabel: '1 kase', portionGrams: 150 },
  { id: 'k_ayran', name: 'Ayran', category: 'kahvalti', kcalPer100g: 37, proteinPer100g: 2.0, portionLabel: '1 bardak (250ml)', portionGrams: 250 },
  { id: 'k_kefir', name: 'Sade Kefir', category: 'kahvalti', kcalPer100g: 52, proteinPer100g: 3.2, portionLabel: '1 su bardağı', portionGrams: 200 },
  { id: 'k_yulaf', name: 'Yulaf Ezmesi (Çiğ)', category: 'kahvalti', kcalPer100g: 370, proteinPer100g: 13.0, portionLabel: '1 porsiyon (100g)', portionGrams: 100 },
  { id: 'k_granola', name: 'Granola / Müsli', category: 'kahvalti', kcalPer100g: 430, proteinPer100g: 9.5, portionLabel: '1 kase', portionGrams: 60 },
  { id: 'k_whey', name: 'Whey Protein Tozu', category: 'kahvalti', kcalPer100g: 390, proteinPer100g: 78.0, portionLabel: '1 ölçek', portionGrams: 32 },
  { id: 'k_kyk_kahvalti', name: 'KYK Kahvaltı Tabağı', category: 'kahvalti', kcalPer100g: 200, proteinPer100g: 6.3, portionLabel: '1 tabak', portionGrams: 350 },

  // ================= MEYVE, SALATA & KURUYEMİŞ =================
  { id: 'm_muz', name: 'Muz', category: 'meyve_kuruyemis', kcalPer100g: 89, proteinPer100g: 1.1, portionLabel: '1 orta adet', portionGrams: 120 },
  { id: 'm_elma', name: 'Elma', category: 'meyve_kuruyemis', kcalPer100g: 52, proteinPer100g: 0.3, portionLabel: '1 orta adet', portionGrams: 150 },
  { id: 'm_portakal', name: 'Portakal', category: 'meyve_kuruyemis', kcalPer100g: 47, proteinPer100g: 0.9, portionLabel: '1 orta adet', portionGrams: 160 },
  { id: 'm_mandalina', name: 'Mandalina', category: 'meyve_kuruyemis', kcalPer100g: 53, proteinPer100g: 0.8, portionLabel: '2 adet', portionGrams: 160 },
  { id: 'm_armut', name: 'Armut', category: 'meyve_kuruyemis', kcalPer100g: 57, proteinPer100g: 0.4, portionLabel: '1 orta adet', portionGrams: 170 },
  { id: 'm_cilek', name: 'Çilek', category: 'meyve_kuruyemis', kcalPer100g: 32, proteinPer100g: 0.7, portionLabel: '1 kase', portionGrams: 150 },
  { id: 'm_karpuz', name: 'Karpuz', category: 'meyve_kuruyemis', kcalPer100g: 30, proteinPer100g: 0.6, portionLabel: '1 dilim', portionGrams: 250 },
  { id: 'm_uzum', name: 'Üzüm', category: 'meyve_kuruyemis', kcalPer100g: 69, proteinPer100g: 0.7, portionLabel: '1 salkım / kase', portionGrams: 150 },
  { id: 'm_kivi', name: 'Kivi', category: 'meyve_kuruyemis', kcalPer100g: 61, proteinPer100g: 1.1, portionLabel: '1 adet', portionGrams: 80 },
  { id: 'm_avokado', name: 'Avokado', category: 'meyve_kuruyemis', kcalPer100g: 160, proteinPer100g: 2.0, portionLabel: 'Yarım adet', portionGrams: 75 },
  { id: 'm_hurma', name: 'Medine Hurması', category: 'meyve_kuruyemis', kcalPer100g: 280, proteinPer100g: 2.0, portionLabel: '3 adet', portionGrams: 45 },
  { id: 'm_kuru_kayisi', name: 'Kuru Kayısı', category: 'meyve_kuruyemis', kcalPer100g: 241, proteinPer100g: 3.4, portionLabel: '4 adet', portionGrams: 40 },
  { id: 'm_yer_fistigi', name: 'Yer Fıstığı (Kavrulmuş)', category: 'meyve_kuruyemis', kcalPer100g: 585, proteinPer100g: 25.0, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_badem', name: 'Çiğ Badem', category: 'meyve_kuruyemis', kcalPer100g: 579, proteinPer100g: 21.0, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_findik', name: 'Fındık', category: 'meyve_kuruyemis', kcalPer100g: 628, proteinPer100g: 15.0, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_ceviz', name: 'Ceviz İçi', category: 'meyve_kuruyemis', kcalPer100g: 654, proteinPer100g: 15.2, portionLabel: '4 tam adet', portionGrams: 25 },
  { id: 'm_antep_fistigi', name: 'Antep Fıstığı (İç)', category: 'meyve_kuruyemis', kcalPer100g: 562, proteinPer100g: 20.0, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_kaju', name: 'Kaju', category: 'meyve_kuruyemis', kcalPer100g: 553, proteinPer100g: 18.2, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_leblebi', name: 'Sarı Leblebi', category: 'meyve_kuruyemis', kcalPer100g: 365, proteinPer100g: 20.0, portionLabel: '1 avuç', portionGrams: 35 },
  { id: 'm_cekirdek', name: 'Ay Çekirdeği (İç)', category: 'meyve_kuruyemis', kcalPer100g: 584, proteinPer100g: 20.8, portionLabel: '1 avuç', portionGrams: 30 },
  { id: 'm_kabak_cekirdegi', name: 'Kabak Çekirdeği (İç)', category: 'meyve_kuruyemis', kcalPer100g: 559, proteinPer100g: 30.2, portionLabel: '1 avuç', portionGrams: 25 },
  { id: 'm_coban_salata', name: 'Çoban Salata (Zeytinyağlı)', category: 'meyve_kuruyemis', kcalPer100g: 52, proteinPer100g: 1.2, portionLabel: '1 kase', portionGrams: 200 },
  { id: 'm_sezar_salata', name: 'Tavuklu Sezar Salata', category: 'meyve_kuruyemis', kcalPer100g: 145, proteinPer100g: 12.0, portionLabel: '1 kase', portionGrams: 280 },
  { id: 'm_kisir', name: 'Kısır', category: 'meyve_kuruyemis', kcalPer100g: 165, proteinPer100g: 4.0, portionLabel: '1 tabak', portionGrams: 200 },
  { id: 'm_cacik', name: 'Cacık', category: 'meyve_kuruyemis', kcalPer100g: 45, proteinPer100g: 2.5, portionLabel: '1 kase', portionGrams: 200 },
  { id: 'm_humus', name: 'Humus', category: 'meyve_kuruyemis', kcalPer100g: 195, proteinPer100g: 7.5, portionLabel: '1 tabak', portionGrams: 100 },

  // ================= ABUR CUBUR & TATLILAR =================
  { id: 'j_cips_lays', name: 'Patates Cipsi (Lays / Ruffles)', category: 'abur_cubur', kcalPer100g: 536, proteinPer100g: 6.2, portionLabel: '1 orta paket', portionGrams: 107, isJunk: true, aliases: 'lays ruffles pringles' },
  { id: 'j_cips_doritos', name: 'Mısır Cipsi (Doritos)', category: 'abur_cubur', kcalPer100g: 498, proteinPer100g: 6.8, portionLabel: '1 orta paket', portionGrams: 113, isJunk: true, aliases: 'doritos nacho taco' },
  { id: 'j_cubuk_kraker', name: 'Çubuk Kraker (Ülker / Eti)', category: 'abur_cubur', kcalPer100g: 410, proteinPer100g: 10.5, portionLabel: '1 paket', portionGrams: 40, isJunk: true },
  { id: 'j_cizi', name: 'Tuzlu Kraker (Çizi / Balık Kraker)', category: 'abur_cubur', kcalPer100g: 475, proteinPer100g: 8.5, portionLabel: '1 paket', portionGrams: 70, isJunk: true },
  { id: 'j_sutlu_cikolata', name: 'Sütlü Çikolata', category: 'abur_cubur', kcalPer100g: 540, proteinPer100g: 7.5, portionLabel: '1 paket (60g)', portionGrams: 60, isJunk: true, aliases: 'ulker milka nestle' },
  { id: 'j_bitter_cikolata', name: 'Bitter Çikolata (%70)', category: 'abur_cubur', kcalPer100g: 550, proteinPer100g: 8.0, portionLabel: '1 paket (60g)', portionGrams: 60, isJunk: true },
  { id: 'j_gofret', name: 'Çikolatalı Gofret', category: 'abur_cubur', kcalPer100g: 530, proteinPer100g: 6.5, portionLabel: '1 adet', portionGrams: 36, isJunk: true, aliases: 'ulker cikolatali gofret' },
  { id: 'j_snickers', name: 'Fıstıklı Karamel Bar (Snickers / Metro)', category: 'abur_cubur', kcalPer100g: 488, proteinPer100g: 8.6, portionLabel: '1 adet', portionGrams: 50, isJunk: true, aliases: 'snickers metro albeni' },
  { id: 'j_albeni', name: 'Karamelli Bisküvi Bar (Albeni / Karam)', category: 'abur_cubur', kcalPer100g: 495, proteinPer100g: 5.5, portionLabel: '1 adet', portionGrams: 40, isJunk: true },
  { id: 'j_browni', name: 'Çikolatalı Kek (Browni Intense / Topkek)', category: 'abur_cubur', kcalPer100g: 455, proteinPer100g: 5.5, portionLabel: '1 adet', portionGrams: 50, isJunk: true },
  { id: 'j_tutku', name: 'Kremalı Kurabiye (Tutku / Biskrem / Oreo)', category: 'abur_cubur', kcalPer100g: 495, proteinPer100g: 6.0, portionLabel: '1 paket', portionGrams: 100, isJunk: true, aliases: 'tutku biskrem oreo negro nero' },
  { id: 'j_burcak', name: 'Yulaflı / Tam Buğday Bisküvi (Burçak)', category: 'abur_cubur', kcalPer100g: 455, proteinPer100g: 7.5, portionLabel: '1 paket', portionGrams: 131, isJunk: true },
  { id: 'j_petibor', name: 'Petibör Bisküvi', category: 'abur_cubur', kcalPer100g: 435, proteinPer100g: 7.0, portionLabel: '5 adet', portionGrams: 35, isJunk: true },
  { id: 'j_halley', name: 'Marshmallowlu Bisküvi (Halley / Cin)', category: 'abur_cubur', kcalPer100g: 430, proteinPer100g: 4.5, portionLabel: '1 adet', portionGrams: 30, isJunk: true },
  { id: 'j_jelibon', name: 'Jelibon / Yumuşak Şeker', category: 'abur_cubur', kcalPer100g: 345, proteinPer100g: 6.0, portionLabel: '1 paket', portionGrams: 80, isJunk: true, aliases: 'haribo jelibon' },
  { id: 'j_patlamis_misir', name: 'Patlamış Mısır (Yağlı/Tuzlu)', category: 'abur_cubur', kcalPer100g: 480, proteinPer100g: 9.0, portionLabel: '1 kase / paket', portionGrams: 50, isJunk: true },
  { id: 'j_magnum', name: 'Çikolatalı Dondurma (Magnum)', category: 'abur_cubur', kcalPer100g: 315, proteinPer100g: 4.0, portionLabel: '1 adet', portionGrams: 85, isJunk: true },
  { id: 'j_cornetto', name: 'Külah Dondurma (Cornetto)', category: 'abur_cubur', kcalPer100g: 270, proteinPer100g: 3.5, portionLabel: '1 adet', portionGrams: 85, isJunk: true },
  { id: 'j_dondurma_top', name: 'Maraş / Sade Dondurma', category: 'abur_cubur', kcalPer100g: 210, proteinPer100g: 4.0, portionLabel: '2 top', portionGrams: 100, isJunk: true },
  { id: 'j_baklava', name: 'Fıstıklı / Cevizli Baklava', category: 'abur_cubur', kcalPer100g: 425, proteinPer100g: 6.5, portionLabel: '2 dilim', portionGrams: 80, isJunk: true },
  { id: 'j_sutlac', name: 'Fırın Sütlaç', category: 'abur_cubur', kcalPer100g: 145, proteinPer100g: 3.8, portionLabel: '1 kase', portionGrams: 200, isJunk: true },
  { id: 'j_kazandibi', name: 'Kazandibi / Tavukgöğsü', category: 'abur_cubur', kcalPer100g: 160, proteinPer100g: 4.0, portionLabel: '1 porsiyon', portionGrams: 180, isJunk: true },
  { id: 'j_profiterol', name: 'Profiterol', category: 'abur_cubur', kcalPer100g: 265, proteinPer100g: 5.0, portionLabel: '1 kase', portionGrams: 180, isJunk: true },
  { id: 'j_trilece', name: 'Trileçe', category: 'abur_cubur', kcalPer100g: 245, proteinPer100g: 5.5, portionLabel: '1 dilim', portionGrams: 150, isJunk: true },
  { id: 'j_kunefe', name: 'Künefe', category: 'abur_cubur', kcalPer100g: 360, proteinPer100g: 7.5, portionLabel: '1 porsiyon', portionGrams: 160, isJunk: true },
  { id: 'j_waffle', name: 'Çikolatalı Meyveli Waffle', category: 'abur_cubur', kcalPer100g: 310, proteinPer100g: 6.0, portionLabel: '1 adet', portionGrams: 250, isJunk: true },
  { id: 'j_cheesecake', name: 'Cheesecake / San Sebastian', category: 'abur_cubur', kcalPer100g: 340, proteinPer100g: 6.5, portionLabel: '1 dilim', portionGrams: 140, isJunk: true },
  { id: 'j_ekler', name: 'Çikolatalı Ekler', category: 'abur_cubur', kcalPer100g: 320, proteinPer100g: 6.0, portionLabel: '3 adet', portionGrams: 100, isJunk: true },
  { id: 'j_kruvasan', name: 'Çikolatalı Kruvasan (7Days)', category: 'abur_cubur', kcalPer100g: 455, proteinPer100g: 7.0, portionLabel: '1 adet', portionGrams: 60, isJunk: true },
  { id: 'j_protein_bar', name: 'Protein Bar', category: 'abur_cubur', kcalPer100g: 375, proteinPer100g: 32.0, portionLabel: '1 adet', portionGrams: 50 },
  { id: 'j_tahin_helva', name: 'Tahin Helvası', category: 'abur_cubur', kcalPer100g: 515, proteinPer100g: 12.0, portionLabel: '1 dilim', portionGrams: 50, isJunk: true },

  // ================= İÇECEKLER =================
  { id: 'i_kola', name: 'Kola (Coca-Cola / Pepsi)', category: 'icecek', kcalPer100g: 42, proteinPer100g: 0, portionLabel: '1 kutu (330ml)', portionGrams: 330, isJunk: true },
  { id: 'i_kola_zero', name: 'Kola Zero / Şekersiz', category: 'icecek', kcalPer100g: 0, proteinPer100g: 0, portionLabel: '1 kutu (330ml)', portionGrams: 330 },
  { id: 'i_fanta', name: 'Fanta / Gazoz / Sprite', category: 'icecek', kcalPer100g: 44, proteinPer100g: 0, portionLabel: '1 kutu (330ml)', portionGrams: 330, isJunk: true },
  { id: 'i_icetea', name: 'Soğuk Çay (Fuse Tea / Lipton)', category: 'icecek', kcalPer100g: 30, proteinPer100g: 0, portionLabel: '1 kutu (330ml)', portionGrams: 330, isJunk: true },
  { id: 'i_meyve_suyu', name: 'Meyve Suyu (Vişne / Şeftali / Portakal)', category: 'icecek', kcalPer100g: 48, proteinPer100g: 0.3, portionLabel: '1 kutu (200ml)', portionGrams: 200, isJunk: true },
  { id: 'i_enerji', name: 'Enerji İçeceği (Red Bull / Monster)', category: 'icecek', kcalPer100g: 45, proteinPer100g: 0, portionLabel: '1 kutu (250ml)', portionGrams: 250, isJunk: true },
  { id: 'i_cikolatali_sut', name: 'Çikolatalı Süt', category: 'icecek', kcalPer100g: 78, proteinPer100g: 3.2, portionLabel: '1 kutu (200ml)', portionGrams: 200, isJunk: true },
  { id: 'i_latte', name: 'Latte / Iced Latte (Şekersiz)', category: 'icecek', kcalPer100g: 45, proteinPer100g: 2.5, portionLabel: '1 orta boy (350ml)', portionGrams: 350 },
  { id: 'i_mocha', name: 'White Chocolate Mocha / Aromalı Kahve', category: 'icecek', kcalPer100g: 95, proteinPer100g: 2.8, portionLabel: '1 orta boy (350ml)', portionGrams: 350, isJunk: true },
  { id: 'i_turk_kahvesi', name: 'Türk Kahvesi (Sade)', category: 'icecek', kcalPer100g: 3, proteinPer100g: 0.2, portionLabel: '1 fincan', portionGrams: 70 },
  { id: 'i_filtre_kahve', name: 'Filtre Kahve / Americano (Sade)', category: 'icecek', kcalPer100g: 2, proteinPer100g: 0.1, portionLabel: '1 kupa', portionGrams: 250 },
  { id: 'i_salep', name: 'Salep', category: 'icecek', kcalPer100g: 95, proteinPer100g: 3.0, portionLabel: '1 fincan', portionGrams: 200, isJunk: true },
  { id: 'i_salgam', name: 'Şalgam Suyu', category: 'icecek', kcalPer100g: 15, proteinPer100g: 0.4, portionLabel: '1 su bardağı', portionGrams: 250 },
];
