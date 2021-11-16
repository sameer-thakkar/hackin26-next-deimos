import { strings } from 'Constants/strings';
import { CITIES, COUNTRY_CODES } from 'Constants/constants';

export const getSafetyBannerDescription = ({ cityCode, countryCode, type }) => {
	switch (true) {
		case countryCode === COUNTRY_CODES.FR.ISO2:
			return strings.SAFE_EXPERIENCE.EU_DESCRIPTION;
		case countryCode === COUNTRY_CODES.IT.ISO2:
			return strings.SAFE_EXPERIENCE.IT_DESCRIPTION;
		case countryCode === COUNTRY_CODES.SG.ISO2:
			return strings.SAFE_EXPERIENCE.SG_DESCRIPTION;
		case countryCode === COUNTRY_CODES.AU.ISO2:
			return strings.SAFE_EXPERIENCE.AU_DESCRIPTION;
		case countryCode === COUNTRY_CODES.NL.ISO2:
			return strings.SAFE_EXPERIENCE.NL_DESCRIPTION;
		case countryCode === COUNTRY_CODES.DE.ISO2 &&
			cityCode === CITIES.BERLIN:
			return strings.SAFE_EXPERIENCE.BERLIN_DESCRIPTION;
		case countryCode === COUNTRY_CODES.AT.ISO2:
			return strings.SAFE_EXPERIENCE.AT_DESCRIPTION;
		default:
			return type === 'SAFETY_BANNERS_TYPE_EXPERIENCE_PAGE'
				? { TEXT: strings.SAFE_EXPERIENCE.EXPERIENCE_DESCRIPTION }
				: { TEXT: strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION };
	}
};
export const getSafetyBannerHeading = countryCode => {
	switch (true) {
		case countryCode === COUNTRY_CODES.FR.ISO2:
		case countryCode === COUNTRY_CODES.IT.ISO2:
			return strings.SAFE_EXPERIENCE.EU_HEADING;
		default:
			return strings.SAFE_EXPERIENCE.HEADING;
	}
};
