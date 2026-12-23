/* chooseX: konfigurasi Supabase
   Isi dua nilai di bawah dari Supabase > Project Settings > API
   Kunci anon/publishable aman berada di situs statis karena semua data dijaga Row Level Security
   JANGAN pernah menaruh kunci service_role atau secret di sini
   Selama nilainya kosong, situs berjalan dalam mode demo tanpa server */
window.CX_CONFIG = {
  supabaseUrl: 'https://diyyzzczwdwuvfrsaemc.supabase.co',
  supabaseAnonKey: ''
};
