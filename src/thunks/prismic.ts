import { PRISMIC_CUSTOM_TYPES, PRISMIC_LANG_MAP } from 'Constants/constants';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { PrismicClient } from 'config/prismic-config';
import { setSafetyBannerCopy } from 'Actions/prismic';

export const fetchSafetyBannerCopy = () => (dispatch, getState) => {
	const state = getState();
	const lang = getCurrentLanguageCode(state);

	return PrismicClient()
		.getSingle(PRISMIC_CUSTOM_TYPES.SAFETY_BANNER, {
			lang: PRISMIC_LANG_MAP[lang] || PRISMIC_LANG_MAP.en,
		})
		.then(document => {
			dispatch(
				setSafetyBannerCopy({
					safetyBannerOptions: document?.data?.options || [],
				}),
			);
		})
		.catch(() => {
			dispatch(
				setSafetyBannerCopy({
					safetyBannerOptions: [],
				}),
			);
		});
};
