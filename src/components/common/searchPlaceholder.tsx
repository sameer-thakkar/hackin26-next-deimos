import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error
import { getFontDetailsByLabel } from '@headout/aer';

import { trackEvent } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getSandboxID } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SEARCH_EFFICACY_EXP_VALUES,
} from 'Constants/analytics';
import {
	HSID_DEFAULT_VALUE,
	SEARCH_PLACEHOLDER,
	SEARCH_PLACEHOLDER_CONTROL,
	SEARCH_PLACEHOLDER_ITEMS,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Container = styled.div`
	position: absolute;
	left: 1.6rem;
	height: 2rem;
	overflow: hidden;
	pointer-events: none;
	display: flex;
	margin-top: 0.1rem;

	@media (max-width: 768px) {
		color: ${colors.GREY_DS.G4a};
		margin-top: 0.3rem;
	}
`;

const ScrollingContainer = styled.div`
	transform: translateY(0);
	transition: transform 0.6s ease-in-out;
	display: flex;
	flex-direction: column;
`;

const StyledItem = styled.span<{ $typeLabel: string }>`
	color: ${colors.GREY_DS.G4};
	margin-bottom: 0.2rem;
	transition: opacity 0.4s ease-in-out;
	opacity: 0;
	margin-right: 0.4rem;

	&:first-child {
		opacity: 1;
	}

	&.placeholder-list-item {
		${({ $typeLabel }) => getFontDetailsByLabel($typeLabel)};
	}

	@media (max-width: 768px) {
		margin-right: 0.3rem;
	}
`;

type SearchPlaceholderProps = {
	itemFontLabel: string;
	noTrack?: boolean;
	appMountTime: number;
	isPlaceholderAnimationTracked: boolean;
	isParentExperimentVariantResolved: boolean;
	setIsPlaceholderAnimationTracked: (
		isPlaceholderAnimationTracked: boolean,
	) => void;
};

const getTransformOffset = (itemFontLabel: string) => {
	switch (itemFontLabel) {
		case TYPE_LABELS.UI_LABEL_MEDIUM:
			return 20;
		case TYPE_LABELS.UI_LABEL_REGULAR:
			return 16;
	}
};

const SearchPlaceholder = ({
	itemFontLabel,
	noTrack = false,
	appMountTime,
	isPlaceholderAnimationTracked,
	isParentExperimentVariantResolved,
	setIsPlaceholderAnimationTracked,
}: SearchPlaceholderProps) => {
	const hsid = useSelector(state => getSandboxID(state));
	const scrollingContainerRef = useRef<HTMLDivElement>(null);
	const [
		searchEfficacyExperimentVariant,
		setSearchEfficacyExperimentVariant,
	] = useState<string | null>(null);

	useEffect(() => {
		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
				noTrack,
			);
			setSearchEfficacyExperimentVariant(variant);
		}
	}, [hsid, noTrack, searchEfficacyExperimentVariant]);

	useEffect(() => {
		if (
			searchEfficacyExperimentVariant ===
				VARIANTS.SEARCH_EFFICACY_TREATMENT &&
			!isPlaceholderAnimationTracked &&
			isParentExperimentVariantResolved
		) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.SEARCH_EFFICACY,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
					SEARCH_EFFICACY_EXP_VALUES.PROMPT_ANIMATION,
				[ANALYTICS_PROPERTIES.LOAD_TIME]: Date.now() - appMountTime,
			});
			setIsPlaceholderAnimationTracked(true);
		}
	}, [
		appMountTime,
		isParentExperimentVariantResolved,
		isPlaceholderAnimationTracked,
		searchEfficacyExperimentVariant,
		setIsPlaceholderAnimationTracked,
	]);

	useEffect(() => {
		const list = scrollingContainerRef.current;
		if (!list) return;

		const transformOffset = getTransformOffset(itemFontLabel);
		let animationInterval: NodeJS.Timer | undefined,
			index = 0;

		animationInterval = setInterval(() => {
			const currentItem: HTMLSpanElement = list.children[
				index
			] as HTMLSpanElement;
			const nextItem: HTMLSpanElement = list.children[
				index + 1
			] as HTMLSpanElement;
			currentItem.style.opacity = '0';
			setTimeout(() => (nextItem.style.opacity = '1'), 300);

			// stop animation when last item is reached
			if (index === SEARCH_PLACEHOLDER_ITEMS.length - 2) {
				clearInterval(animationInterval);
			}

			const listStyles = window.getComputedStyle(list);
			const matrix = listStyles.transform;
			const currentTop = matrix.split(',')[5]; // translateY is the 6th value in the matrix

			list.style.transform = `translateY(${
				// @ts-expect-error
				parseInt(currentTop) - transformOffset - 2
			}px)`;
			index++;
		}, 2000);
	}, [searchEfficacyExperimentVariant]);

	if (searchEfficacyExperimentVariant !== VARIANTS.SEARCH_EFFICACY_TREATMENT)
		return (
			<Container>
				<StyledItem
					className={'placeholder-list-item'}
					$typeLabel={itemFontLabel}
				>
					{SEARCH_PLACEHOLDER_CONTROL}
				</StyledItem>
			</Container>
		);

	return (
		<Container>
			<StyledItem
				className={'placeholder-list-item'}
				$typeLabel={itemFontLabel}
			>
				{SEARCH_PLACEHOLDER}
			</StyledItem>
			<ScrollingContainer ref={scrollingContainerRef}>
				{SEARCH_PLACEHOLDER_ITEMS.map((item, index) => (
					<StyledItem
						className={'placeholder-list-item'}
						$typeLabel={itemFontLabel}
						key={index}
					>
						{item}
					</StyledItem>
				))}
			</ScrollingContainer>
		</Container>
	);
};

export default SearchPlaceholder;
