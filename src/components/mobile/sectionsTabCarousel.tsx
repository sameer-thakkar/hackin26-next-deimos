import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const SectionsTabCarouselContainer = styled.div<{
	$carouselTop?: number | string;
}>`
	display: flex;
	overflow-x: scroll;
	margin: 0.6rem 0;
	padding: 1.2rem 2rem;
	position: sticky;
	top: ${({ $carouselTop }) => `${$carouselTop}rem`};
	transition: top 0.2s ease-in-out;
	z-index: 99; // if changing this to over 100 [n], ensure you increase z-index of StickyFooter to be n+1.
	background: ${colors.WHITE};

	&.shadowed-box {
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}

	&::-webkit-scrollbar {
		width: 0;
		height: 0;
	}

	.prev-button-wrapper {
		left: 0;
		top: 1.5em;
		height: 4em;
		width: 3.4em;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 1.5em;
		height: 4em;
		width: 3.4em;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 3.4em;
		height: 3.4em;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -1.5em;

		svg {
			width: 1.2em;
			height: 1.2em;
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
	}
`;

const SubCategoryCardContainer = styled.a<{ svgUrl?: boolean }>`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.7rem 1.1rem;
	border-radius: 0.4em;
	background: ${colors.WHITE};
	margin: 0 0.4rem;
	cursor: pointer;

	.sub-category-name {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		white-space: nowrap;
	}

	.sub-category-icon-wrapper {
		width: 1.6rem;
		height: 1.6rem;
		margin-right: 0.8rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		.sub-category-icon-wrapper {
			background-color: ${colors.PURPS};
		}
	}
`;

const CAROUSEL_DEFAULT_TOP = 5.6;

const SectionsTabCarousel = ({
	// @ts-expect-error TS(7031): Binding element 'carouselSections' implicitly has ... Remove this comment to see the full error message
	carouselSections,
	marginBetweenSections = 48,
	isOnCollectionsPage = false,
}) => {
	const [activeSection, setActiveSection] = React.useState(0);
	const selfRef = React.useRef(null);
	const hsid = useSelector(state => getSandboxID(state));
	const [carouselTop, setCarouselTop] = React.useState(CAROUSEL_DEFAULT_TOP);

	useEffect(() => {
		// @ts-expect-error TS(7034): Variable 'sectionCarouselHeights' implicitly has t... Remove this comment to see the full error message
		let sectionCarouselHeights = [];
		// @ts-expect-error TS(7034): Variable 'tabCarouselWidths' implicitly has type '... Remove this comment to see the full error message
		let tabCarouselWidths = [];
		carouselSections.map((sectionInfo: any, index: any) => {
			const { type, title } = sectionInfo;
			const constructedId = `${type}_${title.replace(/ /g, '_')}`;
			const tabId = `${type}_${title.replace(/ /g, '_')}_tabs`;
			const selectionElement = document.getElementById(constructedId);
			const tabElement = document.getElementById(tabId);
			const elementDimensionInfo =
				selectionElement?.getBoundingClientRect();
			const tabElementInfo = tabElement?.getBoundingClientRect();
			if (elementDimensionInfo) {
				const { height } = elementDimensionInfo;
				sectionCarouselHeights.push(height + marginBetweenSections);
			}
			if (tabElementInfo) {
				const { width } = tabElementInfo;
				let addedWidth = width;
				if (index > 0) {
					// @ts-expect-error TS(7005): Variable 'tabCarouselWidths' implicitly has an 'an... Remove this comment to see the full error message
					addedWidth = width + tabCarouselWidths[index - 1];
				}
				tabCarouselWidths.push(addedWidth);
			}
		});

		window.addEventListener('scroll', () =>
			// @ts-expect-error TS(7005): Variable 'sectionCarouselHeights' implicitly has a... Remove this comment to see the full error message
			setActionSectionTab(sectionCarouselHeights, tabCarouselWidths),
		);

		return () => {
			window.removeEventListener('scroll', () =>
				// @ts-expect-error TS(7005): Variable 'sectionCarouselHeights' implicitly has a... Remove this comment to see the full error message
				setActionSectionTab(sectionCarouselHeights, tabCarouselWidths),
			);
		};
	}, []);

	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setCarouselTop(10.2); // to accomodate for the updated header with search bar
				} else {
					setCarouselTop(CAROUSEL_DEFAULT_TOP);
				}
			},
			{ threshold: 0.5 },
		);

		if (hsid !== HSID_DEFAULT_VALUE) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
				true,
			);

			if (variant === VARIANTS.SEARCH_EFFICACY_TREATMENT) {
				// @ts-expect-error
				observer.observe(document.querySelector('.header-first-row'));
			}
		}

		return () => {
			observer.disconnect();
		};
	}, [hsid]);

	const setActionSectionTab = (
		sectionCarouselHeights: any,
		tabCarouselWidths: any,
	) => {
		const tabsNode = selfRef.current;
		if ((tabsNode as any)?.getBoundingClientRect()?.top <= 57) {
			(tabsNode as any)?.classList.add('shadowed-box');
		} else {
			(tabsNode as any)?.classList.remove('shadowed-box');
		}
		const { type, title } = carouselSections[0];
		const constructedId = `${type}_${title.replace(/ /g, '_')}`;
		const selectionElement = document.getElementById(constructedId);
		const elementDimensionInfo = selectionElement?.getBoundingClientRect();
		if (elementDimensionInfo) {
			const { top } = elementDimensionInfo;
			const windowWidth = window.innerWidth;
			if (top <= 136) {
				let firstElementOffset = 136 - top;
				let sectionNumber = 0;
				while (firstElementOffset >= 0) {
					firstElementOffset -= sectionCarouselHeights[sectionNumber];
					sectionNumber++;
				}
				if (sectionNumber >= 1) {
					setActiveSection(sectionNumber);
				}
				if (
					tabCarouselWidths[sectionNumber - 1] > windowWidth - 30 &&
					tabsNode
				) {
					(tabsNode as any).scrollLeft =
						tabCarouselWidths[sectionNumber - 1] - windowWidth / 2;
				}
				if (
					tabCarouselWidths[sectionNumber - 1] < windowWidth &&
					tabsNode
				) {
					(tabsNode as any).scrollLeft = 0;
				}
			} else {
				setActiveSection(0);
			}
		}
	};

	const onSectionTabClick = ({ constructedId }: any) => {
		const selectionElement = document.getElementById(constructedId);
		window.scrollTo({
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			top: selectionElement.offsetTop - 56 - 80,
			left: 0,
			behavior: 'smooth',
		});
	};

	const sectionTabCards = carouselSections.map(
		(sectionTab: any, index: any) => {
			const { title, type, entityId, isCategory } = sectionTab;
			const id = `${type}_${title.replace(/ /g, '_')}_tabs`;
			const constructedId = `${type}_${title.replace(/ /g, '_')}`;
			const subCategoryCardClass = classNames({
				selected: index + 1 === activeSection,
			});
			return (
				<SubCategoryCardContainer
					className={subCategoryCardClass}
					key={id}
					id={id}
					onClick={() => onSectionTabClick({ constructedId })}
					// @ts-expect-error TS(2769): No overload matches this call.
					svgUrl={getCategoryIconUrl({ entityId, isCategory })}
				>
					<Conditional if={!isOnCollectionsPage}>
						<div className='sub-category-icon-wrapper' />
					</Conditional>
					<LSpan className={'sub-category-name'}>{title}</LSpan>
				</SubCategoryCardContainer>
			);
		},
	);
	return (
		<SectionsTabCarouselContainer $carouselTop={carouselTop} ref={selfRef}>
			{sectionTabCards}
		</SectionsTabCarouselContainer>
	);
};
export default SectionsTabCarousel;
