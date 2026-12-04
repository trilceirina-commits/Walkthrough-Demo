import { FRAMEWORK_LANGUAGE_MODE, type FrameworkLanguageMode } from "@workspace/walkthrough-lenses";

export type LanguageMode = FrameworkLanguageMode;

/** The district's language mode (LANGUAGE_MODE secret), plain unless set to explicit. */
export function useLanguageMode(): LanguageMode {
  return FRAMEWORK_LANGUAGE_MODE;
}
