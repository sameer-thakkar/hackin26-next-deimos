import { shallowEqual, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { PersonaGallery } from '@headout/espeon/components/PersonaGallery';

import { getPersonaAffinityTrackingContext } from 'Utils/analytics';
import {
	getCurrentCity,
	getCurrentCityCode,
	getCurrentLanguageCode,
	getDeviceType,
} from 'Utils/stateUtils';

import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { pageSectionContentStyles, pageSectionRootStyles } from './styles';

type TPersonaEntryBoxProps = {
	onScrollIntoView: (ref: React.RefObject<HTMLElement>) => void;
	sectionTitle: string;
};

const PersonaAffinityEntryBox = ({
	onScrollIntoView,
	sectionTitle,
}: TPersonaEntryBoxProps) => {
	const { isDesktop, lang, cityName, currentCity } = useSelector(state => {
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const currentCity = getCurrentCityCode(state);
		const cityName = getCurrentCity(state)?.displayName;
		const lang = (getCurrentLanguageCode(state) as string).toUpperCase();
		return { isDesktop, lang, cityName, currentCity };
	}, shallowEqual);

	const router = useRouter();

	const personaAffinities = useZStore(state => state.personas[currentCity]);

	const sectionHeading = strings.formatString(sectionTitle, cityName || '');

	const handlePersonaClick = (urlSlug: string) => {
		router.push(urlSlug);
	};

	if (!personaAffinities || personaAffinities.length <= 2) return null;

	return (
		<PageSection
			title={sectionHeading}
			trackingContext={{
				onSectionViewed: onScrollIntoView,
			}}
			overrideStyles={{
				root: pageSectionRootStyles,
				content: pageSectionContentStyles,
			}}
			data-qa-marker='qaid-persona-affinity-container'
			data-qa-marker-title='qaid-persona-affinity-heading'
		>
			<PersonaGallery
				personaData={personaAffinities}
				lang={lang}
				isDesktop={isDesktop}
				sectionHeading={sectionHeading}
				onScrollIntoView={onScrollIntoView}
				trackingContext={getPersonaAffinityTrackingContext(
					sectionHeading,
				)}
				handlePersonaClick={handlePersonaClick}
			/>
		</PageSection>
	);
};

export default PersonaAffinityEntryBox;
