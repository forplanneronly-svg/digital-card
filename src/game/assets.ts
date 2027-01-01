function getAssetUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}

export const ASSETS = {
  // Illustrated room backdrop
  roomBg: getAssetUrl('src/assets/images/room_bg_v4_1797720449854.jpg'),
  // Helmut room sprites
  helmutFront: getAssetUrl('src/assets/images/helmut_sprite_front_blue_1797805901056.jpg'),
  helmutSide: getAssetUrl('src/assets/images/helmut_sprite_side_blue_1797805901578.jpg'),
  helmutBack: getAssetUrl('src/assets/images/helmut_sprite_back_1797717274540.jpg'),
  helmutWalk: getAssetUrl('src/assets/images/helmut_sprite_walk_blue_1797805923954.jpg'),
  // Character dialogue & chat portraits
  portraitHelmutNeutral: getAssetUrl(
    'src/assets/images/portrait_helmut_neutral_blue_1797805900464.jpg'
  ),
  portraitHelmutDetermined: getAssetUrl(
    'src/assets/images/portrait_helmut_determined_blue_1797805899771.jpg'
  ),
  portraitHelmutShocked: getAssetUrl(
    'src/assets/images/portrait_helmut_shocked_blue_1797805902326.jpg'
  ),
  portraitHelmutAnnoyed: getAssetUrl(
    'src/assets/images/portrait_helmut_annoyed_blue_1797805901746.jpg'
  ),
  portraitHelmutHappy: getAssetUrl(
    'src/assets/images/helmut_happy_1798738810378.jpg'
  ),
  portraitHelmutExcited: getAssetUrl(
    'src/assets/images/helmut_excited_1798738809219.jpg'
  ),
  portraitHelmutSmirk: getAssetUrl(
    'src/assets/images/helmut_smirk_1798738810357.jpg'
  ),
  portraitHelmutThinking: getAssetUrl(
    'src/assets/images/helmut_thinking_1798738809738.jpg'
  ),
  portraitKarinaHumanShocked: getAssetUrl(
    'src/assets/images/portrait_karina_human_shocked_1797720424503.jpg'
  ),
  // 16-bit pixel art Karina expressions for Command Prompt
  karinaPixelCmd: getAssetUrl(
    'src/assets/images/karina_pixel_cat_idle_1798666298314.jpg'
  ),
  karinaPixelConfused: getAssetUrl(
    'src/assets/images/karina_pixel_cat_confused_1798666325519.jpg'
  ),
  karinaPixelHappy: getAssetUrl(
    'src/assets/images/karina_pixel_happy_1798716791371.jpg'
  ),
  karinaPixelShy: getAssetUrl(
    'src/assets/images/karina_pixel_shy_1798716791123.jpg'
  ),
  karinaPixelPout: getAssetUrl(
    'src/assets/images/karina_pixel_pout_1798716791355.jpg'
  ),
  karinaPixelSleepy: getAssetUrl(
    'src/assets/images/karina_pixel_sleepy_1798716791864.jpg'
  ),
  // Desktop wallpaper & icons
  win11BloomDark: getAssetUrl('src/assets/images/win11_bloom_dark.jpg'),
  steamIcon: getAssetUrl('src/assets/images/steam_icon.png'),
  // Telegram channel cover, track covers, and reaction sticker
  volnaCover: getAssetUrl('src/assets/images/volna_cover.png'),
  coverHollyflame: getAssetUrl('src/assets/images/cover_hollyflame.png'),
  coverSova: getAssetUrl('src/assets/images/cover_sova.png'),
  coverGrillyazh: getAssetUrl('src/assets/images/cover_grillyazh.png'),
  coverTridnya: getAssetUrl('src/assets/images/cover_tridnya.png'),
  coverSeventeen: getAssetUrl('src/assets/images/cover_17seventeen.png'),
  coverLizzz: getAssetUrl('src/assets/images/cover_lizzz.png'),
  coverRobopup: getAssetUrl('src/assets/images/cover_robopup.png'),
  coverOtmel: getAssetUrl('src/assets/images/cover_otmel.png'),
  coverZakray: getAssetUrl('src/assets/images/cover_zakray.png'),
  coverGrechka: getAssetUrl('src/assets/images/cover_grechka.png'),
  stickerCatHeadphones: getAssetUrl('src/assets/images/sticker_cat_headphones.png'),
  // Matan Even YouTube tab images
  matanBanner: getAssetUrl('src/assets/images/matan_banner.jpg'),
  matanAvatar: getAssetUrl('src/assets/images/matan_avatar.jpg'),
  matanV1: getAssetUrl('src/assets/images/matan_v1.jpg'),
  matanV2: getAssetUrl('src/assets/images/matan_v2.jpg'),
  matanV3: getAssetUrl('src/assets/images/matan_v3.jpg'),
  // Additional non-functional Chrome tabs
  faviconTodos: getAssetUrl('src/assets/images/favicon_todos.png'),
  amazonSwitch1: getAssetUrl('src/assets/images/amazon_switch1.jpg'),
  amazonSwitchOled: getAssetUrl('src/assets/images/amazon_switch_oled.jpg'),
  amazonSwitch2: getAssetUrl('src/assets/images/amazon_switch2.jpg'),
  // Audio tracks for Telegram channel "Волна на двоих"
  trackHollyflame: getAssetUrl('assets/audio/hollyflame_pomnyu.mp3'),
  trackRealGirl: getAssetUrl('assets/audio/real_girl_carttie_mill.m4a'),
  trackTvoimSnegom: getAssetUrl('assets/audio/davajj_na_ty_tvoim_snegom.mp3'),
  trackPerviySneg: getAssetUrl('assets/audio/sova_perviy_sneg.m4a'),
  trackSlyakot: getAssetUrl('assets/audio/yohji_da_vertu_slyakot.mp3'),
  trackGrillyazh: getAssetUrl('assets/audio/grillyazh_dvinulsya_na_tebe.mp3'),
  trackNeVyvodi: getAssetUrl('assets/audio/tri_dnya_dozhdya_ne_vyvodi.mp3'),
  trackPopolam: getAssetUrl('assets/audio/dope17_volhey_popolam.mp3'),
  trackKarina: getAssetUrl('assets/audio/luxelin_sqftyboy_karina.mp3'),
  trackYaBuduSkuchat: getAssetUrl('assets/audio/kynzai_ya_budu_skuchat.mp3'),
  trackNaPolu: getAssetUrl('assets/audio/17seventeen_na_polu.mp3'),
  trackNoch: getAssetUrl('assets/audio/lizzz_noch.m4a'),
  trackRobopup: getAssetUrl('assets/audio/robopup_program_me.m4a'),
  trackOtmel: getAssetUrl('assets/audio/otmel_ogni.m4a'),
  trackZakray: getAssetUrl('assets/audio/tri_dnya_dozhdya_za_kray.mp3'),
  trackGrechka: getAssetUrl('assets/audio/grillyazh_grechka.m4a'),
} as const;
