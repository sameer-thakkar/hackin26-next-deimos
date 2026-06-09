import { shallowEqual } from 'react-redux';
import { useRouter } from 'next/router';
import {
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { PersonaGallery } from '@headout/espeon/components/PersonaGallery';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getPersonaAffinityTrackingContext } from 'Utils/analytics';
import { getCurrentLanguageCode, getDeviceType } from 'Utils/stateUtils';
import type { TIntlMessageKey } from 'I18n/messageKeyTypes';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEVICE_TYPE } from 'Constants/constants';

import { pageSectionContentStyles, pageSectionRootStyles } from './styles';

type TPersonaEntryBoxProps = {
	onScrollIntoView: (ref: React.RefObject<HTMLElement>) => void;
	sectionTitle: string;
};

const PersonaAffinityEntryBox = ({
	onScrollIntoView,
	sectionTitle,
}: TPersonaEntryBoxProps) => {
	const intl = useIntlAdapter();
	const { isDesktop, lang } = useAppSelector(state => {
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const lang = (getCurrentLanguageCode(state) as string).toUpperCase();
		return { isDesktop, lang };
	}, shallowEqual);
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const cityName = useZStore(state => getCurrentCity(state)?.displayName);

	const router = useRouter();

	const personaAffinities = useZStore(
		state => state.personas[currentCityCode],
	);

	const sectionHeading = intl.formatMessage(
		sectionTitle as TIntlMessageKey,
		cityName || '',
	);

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
