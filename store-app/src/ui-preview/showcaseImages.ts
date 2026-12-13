import type { ImageProps } from "expo-image";

export type ShowcaseImageSource = NonNullable<ImageProps["source"]>;

/* eslint-disable @typescript-eslint/no-require-imports */
export const SHOWCASE_IMAGES = {
  hero1023: require("../../assets/images/snidel/hero-1023.webp") as ShowcaseImageSource,
  hero1201: require("../../assets/images/snidel/hero-1201.webp") as ShowcaseImageSource,
  onboardingCover: require("../../assets/images/snidel/onboarding-cover.webp") as ShowcaseImageSource,
  tryonOriginal: require("../../assets/images/snidel/tryon-original.webp") as ShowcaseImageSource,

  catOuterwear: require("../../assets/images/snidel/cat-outerwear.webp") as ShowcaseImageSource,
  catKnitwear: require("../../assets/images/snidel/cat-knitwear.webp") as ShowcaseImageSource,
  catDresses: require("../../assets/images/snidel/cat-dresses.webp") as ShowcaseImageSource,
  catSkirts: require("../../assets/images/snidel/cat-skirts.webp") as ShowcaseImageSource,

  prodNapoleon1: require("../../assets/images/snidel/prod-napoleon-1.webp") as ShowcaseImageSource,
  prodNapoleon2: require("../../assets/images/snidel/prod-napoleon-2.webp") as ShowcaseImageSource,

  prodRibbon1: require("../../assets/images/snidel/prod-ribbon-1.webp") as ShowcaseImageSource,
  prodRibbon2: require("../../assets/images/snidel/prod-ribbon-2.webp") as ShowcaseImageSource,

  prodCardigan1: require("../../assets/images/snidel/prod-cardigan-1.webp") as ShowcaseImageSource,
  prodCardigan2: require("../../assets/images/snidel/prod-cardigan-2.webp") as ShowcaseImageSource,

  prodSkirt1: require("../../assets/images/snidel/prod-skirt-1.webp") as ShowcaseImageSource,
  prodSkirt2: require("../../assets/images/snidel/prod-skirt-2.webp") as ShowcaseImageSource,

  museAsa1023: require("../../assets/images/snidel/muse-asa-1023.webp") as ShowcaseImageSource,
  museRuka1023: require("../../assets/images/snidel/muse-ruka-1023.webp") as ShowcaseImageSource,
  museDuo1023: require("../../assets/images/snidel/muse-duo-1023.webp") as ShowcaseImageSource,
  museAsa1201: require("../../assets/images/snidel/muse-asa-1201.webp") as ShowcaseImageSource,
  museRuka1201: require("../../assets/images/snidel/muse-ruka-1201.webp") as ShowcaseImageSource,
  museDuo1201: require("../../assets/images/snidel/muse-duo-1201.webp") as ShowcaseImageSource,
} as const;
/* eslint-enable @typescript-eslint/no-require-imports */
