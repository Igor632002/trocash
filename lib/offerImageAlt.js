import { copy as UI_COPY } from "./uiResources";

export function getOfferImageAlt(title, copy) {
  const text = copy || UI_COPY.pt;
  const trimmedTitle = title?.trim();
  return trimmedTitle
    ? (text.offerImageAlt || UI_COPY.pt.offerImageAlt).replace("{title}", trimmedTitle)
    : (text.offerImageAltWithoutTitle || UI_COPY.pt.offerImageAltWithoutTitle);
}
