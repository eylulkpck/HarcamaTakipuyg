import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

export interface Harcama {
  id: string;
  ad: string;
  tutar: number;
  kategori: string;
  tarih: string;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,  // ← BUNU EKLE
})
export class HomePage implements OnInit {
  // Form alanları
  harcamaAdi: string = '';
  harcamaTutar: number | null = null;
  harcamaKategori: string = '';

  // Veriler
  harcamalar: Harcama[] = [];
  filtrelenmisHarcamalar: Harcama[] = [];
  aktifFiltre: string = 'Tümü';

  // Sabitler
  readonly DEPOLAMA_ANAHTARI = 'harcamalar_v1';

  readonly kategoriler = [
    { deger: 'Yiyecek & İçecek', ikon: '🍔' },
    { deger: 'Ulaşım',           ikon: '🚗' },
    { deger: 'Eğlence',          ikon: '🎬' },
    { deger: 'Sağlık',           ikon: '💊' },
    { deger: 'Fatura',           ikon: '📄' },
    { deger: 'Diğer',            ikon: '📦' },
  ];

  readonly filtreler = ['Tümü', 'Yiyecek & İçecek', 'Ulaşım', 'Eğlence', 'Sağlık', 'Fatura', 'Diğer'];

  readonly kategoriRenkler: { [key: string]: { bg: string; text: string; border: string; ikon: string } } = {
    'Yiyecek & İçecek': { bg: '#e8f5e9', text: '#2e7d32', border: '#66bb6a', ikon: '🍔' },
    'Ulaşım':           { bg: '#e3f2fd', text: '#1565c0', border: '#42a5f5', ikon: '🚗' },
    'Eğlence':          { bg: '#fce4ec', text: '#880e4f', border: '#ec407a', ikon: '🎬' },
    'Sağlık':           { bg: '#e8eaf6', text: '#283593', border: '#5c6bc0', ikon: '💊' },
    'Fatura':           { bg: '#fff8e1', text: '#e65100', border: '#ffa726', ikon: '📄' },
    'Diğer':            { bg: '#f3e5f5', text: '#6a1b9a', border: '#ab47bc', ikon: '📦' },
  };

  constructor(
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ngOnInit(): void {
    this.harcamalariYukle();
  }

  // ─── LocalStorage İşlemleri ───────────────────────────

  harcamalariYukle(): void {
    const veri = localStorage.getItem(this.DEPOLAMA_ANAHTARI);
    this.harcamalar = veri ? JSON.parse(veri) : [];
    this.filtreUygula();
  }

  harcamalariKaydet(): void {
    localStorage.setItem(this.DEPOLAMA_ANAHTARI, JSON.stringify(this.harcamalar));
  }

  // ─── Hesaplamalar ─────────────────────────────────────

  get toplamHarcama(): number {
    return this.filtrelenmisHarcamalar.reduce((toplam, h) => toplam + h.tutar, 0);
  }

  get harcamaSayisi(): number {
    return this.filtrelenmisHarcamalar.length;
  }

  filtreUygula(): void {
    if (this.aktifFiltre === 'Tümü') {
      this.filtrelenmisHarcamalar = [...this.harcamalar];
    } else {
      this.filtrelenmisHarcamalar = this.harcamalar.filter(
        h => h.kategori === this.aktifFiltre
      );
    }
    // Tarihe göre yeniden eskiye sırala
    this.filtrelenmisHarcamalar.sort(
      (a, b) => new Date(b.tarih).getTime() - new Date(a.tarih).getTime()
    );
  }

  filtreSecChange(filtre: string): void {
    this.aktifFiltre = filtre;
    this.filtreUygula();
  }

  // ─── Harcama Ekleme ───────────────────────────────────

  async harcamaEkle(): Promise<void> {
    // Validasyon
    if (!this.harcamaAdi?.trim()) {
      await this.toastGoster('Lütfen harcama adı girin!', 'warning');
      return;
    }
    if (!this.harcamaTutar || this.harcamaTutar <= 0) {
      await this.toastGoster('Geçerli bir tutar girin!', 'warning');
      return;
    }
    if (!this.harcamaKategori) {
      await this.toastGoster('Lütfen kategori seçin!', 'warning');
      return;
    }

    const yeniHarcama: Harcama = {
      id: Date.now().toString(),
      ad: this.harcamaAdi.trim(),
      tutar: Number(this.harcamaTutar),
      kategori: this.harcamaKategori,
      tarih: new Date().toISOString(),
    };

    this.harcamalar.unshift(yeniHarcama);
    this.harcamalariKaydet();

    // Formu sıfırla
    this.harcamaAdi = '';
    this.harcamaTutar = null;
    this.harcamaKategori = '';

    // Filtreyi tümüne getir
    this.aktifFiltre = 'Tümü';
    this.filtreUygula();

    await this.toastGoster(
      `✅ "${yeniHarcama.ad}" eklendi — ${this.tutarFormatla(yeniHarcama.tutar)}`,
      'success'
    );
  }

  // ─── Silme İşlemleri ──────────────────────────────────

  async silmeOnayGoster(harcama: Harcama): Promise<void> {
    const alert = await this.alertController.create({
      header: '🗑 Harcamayı Sil',
      message: `"<strong>${harcama.ad}</strong>" kaydını silmek istiyor musunuz?`,
      buttons: [
        {
          text: 'Vazgeç',
          role: 'cancel',
        },
        {
          text: 'Sil',
          role: 'destructive',
          handler: async () => {
            this.harcamaGercektenSil(harcama);
          },
        },
      ],
    });
    await alert.present();
  }

  async harcamaGercektenSil(harcama: Harcama): Promise<void> {
    this.harcamalar = this.harcamalar.filter(h => h.id !== harcama.id);
    this.harcamalariKaydet();
    this.filtreUygula();
    await this.toastGoster(`"${harcama.ad}" silindi.`, 'danger');
  }

  async tumHarcamalariSil(): Promise<void> {
    if (this.harcamalar.length === 0) {
      await this.toastGoster('Silinecek kayıt bulunmuyor.', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: '⚠️ Tüm Kayıtları Sil',
      message: `<strong>${this.harcamalar.length} kayıt</strong> kalıcı olarak silinecek. Bu işlem geri alınamaz!`,
      buttons: [
        {
          text: 'Vazgeç',
          role: 'cancel',
        },
        {
          text: 'Tümünü Sil',
          role: 'destructive',
          handler: async () => {
            this.harcamalar = [];
            this.harcamalariKaydet();
            this.filtreUygula();
            await this.toastGoster('Tüm kayıtlar silindi.', 'danger');
          },
        },
      ],
    });
    await alert.present();
  }

  // ─── Yardımcı Metodlar ────────────────────────────────

  async toastGoster(mesaj: string, renk: string = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message: mesaj,
      duration: 2500,
      position: 'bottom',
      color: renk,
      buttons: [{ text: '✕', role: 'cancel' }],
    });
    await toast.present();
  }

  tutarFormatla(tutar: number): string {
    return tutar.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    });
  }

  tarihFormatla(isoTarih: string): string {
    return new Date(isoTarih).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  kategoriRenk(kategori: string): { bg: string; text: string; border: string; ikon: string } {
    return this.kategoriRenkler[kategori] ?? this.kategoriRenkler['Diğer'];
  }

  trackById(index: number, item: Harcama): string {
    return item.id;
  }
}