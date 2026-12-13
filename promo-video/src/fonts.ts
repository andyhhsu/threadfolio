import { continueRender, delayRender, staticFile } from 'remotion';

let loaded = false;

export const FONT_SERIF = 'CuijianSerif';
export const FONT_SANS = 'CuijianSans';

export function ensureFontsLoaded(): void {
  if (loaded || typeof document === 'undefined' || typeof FontFace === 'undefined') {
    return;
  }
  loaded = true;
  const handle = delayRender('Loading local Noto TC fonts');

  const faces = [
    new FontFace(FONT_SERIF, `url(${staticFile('fonts/NotoSerifTC_400Regular.ttf')})`, {
      weight: '400',
      style: 'normal',
    }),
    new FontFace(FONT_SERIF, `url(${staticFile('fonts/NotoSerifTC_700Bold.ttf')})`, {
      weight: '700',
      style: 'normal',
    }),
    new FontFace(FONT_SANS, `url(${staticFile('fonts/NotoSansTC_400Regular.ttf')})`, {
      weight: '400',
      style: 'normal',
    }),
    new FontFace(FONT_SANS, `url(${staticFile('fonts/NotoSansTC_700Bold.ttf')})`, {
      weight: '700',
      style: 'normal',
    }),
  ];

  Promise.all(
    faces.map(async (face) => {
      const loadedFace = await face.load();
      document.fonts.add(loadedFace);
    })
  )
    .catch((err) => {
      console.error('Font loading error:', err);
    })
    .finally(() => {
      continueRender(handle);
    });
}
