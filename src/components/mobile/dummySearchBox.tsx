import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error
import { getFontDetailsByLabel } from '@headout/aer';

import SearchPlaceholder from 'Components/common/searchPlaceholder';

import { SmallSearchIconSvg } from 'Assets/svg/feedPage/SmallSearchIconSvg';

import { trackEvent } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getSandboxID } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SEARCH_EFFICACY_EXP_VALUES,
} from 'Constants/analytics';
import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledSearchInputWrapper = styled.div<{ $isSticky?: boolean }>`
	position: relative;
	width: 100%;
	max-width: 100%;
	height: 52px;
	background-color: ${colors.WHITE};
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 8px;
	overflow: hidden;
	z-index: 10;
	display: flex;
	align-items: center;

	input {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		color: ${colors.GREY_DS.G4a};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		padding: 0 1.6rem;
	}

	svg {
		position: absolute;
		right: 1.6rem;
		top: 50%;
		transform: translateY(-50%);
		width: 20px;
		height: 20px;
	}

	${({ $isSticky }) =>
		$isSticky &&
		` 
		height: 4rem;
		box-shadow: none;
		border-radius: 0.8rem;
		border: 1px solid ${colors.GREY_DS.G6};

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	`}
`;

type DummySearchBoxProps = {
	searchLocation: string;
	isSticky?: boolean;
	appMountTime?: number;
};

const DummySearchBox = ({
	searchLocation,
	isSticky,
	appMountTime,
}: DummySearchBoxProps) => {
	const router = useRouter();
	const hsid = useSelector(state => getSandboxID(state));
	const [componentMountTime, setComponentMountTime] = useState<number>(0);
	const [
		searchEfficacyExperimentVariant,
		setSearchEfficacyExperimentVariant,
	] = useState<string | null>(null);
	const [isPlaceholderAnimationTracked, setIsPlaceholderAnimationTracked] =
		useState<boolean>(false);

	const onSearchClick = () => {
		const {
			query: { lang },
		} = router;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: searchLocation,
		});
		router.push(
			`${lang ? '/[lang]' : ''}/search`,
			`${lang ? `/${lang}` : ''}/search`,
		);
		return;
	};

	useEffect(() => {
		if (componentMountTime) return;

		setComponentMountTime(Date.now());
	}, []);

	useEffect(() => {
		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
				true,
			);
			setSearchEfficacyExperimentVariant(variant);

			if (variant === VARIANTS.SEARCH_EFFICACY_TREATMENT && isSticky) {
				trackEvent({
					eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
					[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
						EXPERIMENT_NAMES.SEARCH_EFFICACY,
					[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
						SEARCH_EFFICACY_EXP_VALUES.STICKY_SEARCH,
					// @ts-expect-error
					[ANALYTICS_PROPERTIES.LOAD_TIME]: Date.now() - appMountTime,
				});
			}
		}
	}, [appMountTime, hsid, isSticky, searchEfficacyExperimentVariant]);

	return (
		<StyledSearchInputWrapper $isSticky={isSticky} onClick={onSearchClick}>
			<input type='text' />
			<SearchPlaceholder
				itemFontLabel={TYPE_LABELS.UI_LABEL_REGULAR}
				noTrack
				appMountTime={appMountTime ?? componentMountTime}
				isParentExperimentVariantResolved={
					!!searchEfficacyExperimentVariant
				}
				isPlaceholderAnimationTracked={isPlaceholderAnimationTracked}
				setIsPlaceholderAnimationTracked={
					setIsPlaceholderAnimationTracked
				}
			/>
			<SmallSearchIconSvg className={'location-pin-icon'} />
		</StyledSearchInputWrapper>
	);
};

export default DummySearchBox;
