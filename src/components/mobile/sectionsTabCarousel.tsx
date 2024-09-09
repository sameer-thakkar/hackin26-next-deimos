import React, { useEffect } from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCategoryIconUrl } from 'Utils/imageUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const SectionsTabCarouselContainer = styled.div<{
	$carouselTop?: number | string;
}>`
	display: flex;
	overflow-x: scroll;
	margin: 0.375rem 0;
	padding: 0.75rem 1.25rem;
	position: sticky;
	top: 3.5rem;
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
		top: 0.9375rem;
		height: 2.5rem;
		width: 2.125rem;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 0.9375rem;
		height: 2.5rem;
		width: 2.125rem;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 2.125rem;
		height: 2.125rem;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -0.9375rem;

		svg {
			width: 0.75rem;
			height: 0.75rem;
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
	}
`;

const SubCategoryCardContainer = styled.button`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.4375rem 0.6875rem;
	border-radius: 0.25rem;
	background: ${colors.WHITE};
	margin: 0 0.25rem;
	cursor: pointer;

	.sub-category-name {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		white-space: nowrap;
	}

	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}
	}
`;

const SectionsTabCarousel = ({
	carouselSections,
	isOnCollectionsPage = false,
	onOverrideLazyload,
	onSectionTabClick: onSectionTabClickFromProps,
}: {
	isOnCollectionsPage?: boolean;
	onOverrideLazyload: () => void;
	carouselSections: any;
	onSectionTabClick?: ({ constructedId, sectionTab, index }: any) => void;
}) => {
	const [activeSection, setActiveSection] = React.useState(0);
	const selfRef = React.useRef(null);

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
				sectionCarouselHeights.push(height);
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

	const onSectionTabClick = async ({
		constructedId,
		sectionTab,
		index,
	}: any) => {
		if (onOverrideLazyload) await onOverrideLazyload();
		const selectionElement = document.getElementById(constructedId);
		window.scrollTo({
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			top: selectionElement.offsetTop - 56 - 80,
			left: 0,
			behavior: 'smooth',
		});
		onSectionTabClickFromProps?.({ constructedId, sectionTab, index });
	};

	const sectionTabCards = carouselSections.map(
		(sectionTab: any, index: any) => {
			const { title, type, entityId, isCategory } = sectionTab;
			const id = `${type}_${title.replace(/ /g, '_')}_tabs`;
			const constructedId = `${type}_${title.replace(/ /g, '_')}`;
			const isSelected = index + 1 === activeSection;
			const subCategoryCardClass = classNames({
				selected: isSelected,
			});
			return (
				<SubCategoryCardContainer
					className={subCategoryCardClass}
					key={id}
					id={id}
					onClick={() =>
						onSectionTabClick({ constructedId, sectionTab, index })
					}
				>
					<Conditional if={!isOnCollectionsPage}>
						<CategorySubCategoryIcon
							isActive={isSelected}
							svgUrl={getCategoryIconUrl({
								entityId,
								isCategory,
							})}
							name={title}
						/>
					</Conditional>
					<LSpan className={'sub-category-name'}>{title}</LSpan>
				</SubCategoryCardContainer>
			);
		},
	);
	return (
		<SectionsTabCarouselContainer ref={selfRef}>
			{sectionTabCards}
		</SectionsTabCarouselContainer>
	);
};
export default SectionsTabCarousel;
