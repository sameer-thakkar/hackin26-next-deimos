import ExperiencesSection from 'Components/desktop/experiencesSection';

import { CITY_PAGE } from 'Constants/analytics';
import { CITY_FILTER_TYPE, SORT_MODE_KEY } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { COMBOS_LIMIT, MIN_COMBOS_TO_DISPLAY } from './constants';
import { sectionContainer } from './styles';
import type { TCombosSectionProps } from './types';

const CombosSection = ({ cityCode, lang }: TCombosSectionProps) => (
	<ExperiencesSection
		cityCode={cityCode}
		lang={lang}
		filterType={CITY_FILTER_TYPE.COMBOS}
		sortType={SORT_MODE_KEY.POPULARITY}
		sectionTitle={strings.DO_MORE_SAVE_MORE}
		sectionAnalyticsKey={CITY_PAGE.COMBOS}
		minProductsToDisplay={MIN_COMBOS_TO_DISPLAY}
		limit={COMBOS_LIMIT}
		className={sectionContainer}
		showSeeAll={false}
		dataQaMarker='qaid-combos-deals-sections'
	/>
);

export default CombosSection;
