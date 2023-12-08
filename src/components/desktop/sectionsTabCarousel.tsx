import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';

import { debounce } from 'Utils/gen';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const SectionsTabCarouselContainer = styled.div`
	width: 100%;
	margin: 3.2rem auto 2.4rem;
	padding: 1.6rem 0;
	position: sticky;
	top: 12.8em;
	background: ${colors.WHITE};
	z-index: 6;

	.cities-card-list {
		width: 120rem;
		margin: 0 auto;
	}

	.prev-button-wrapper {
		left: 0;
		top: 2.2rem;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 2.2rem;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 3.2em;
		height: 3.2em;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -1.6em;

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

const SectionsListItem = styled.li`
	margin-right: 1.2rem;

	&:last-child {
		margin-right: 0;
	}
`;

const SectionsCardCarousel = styled.button<{ svgUrl?: string }>`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 1.1rem 1.5rem;
	border-radius: 0.4em;
	background: ${colors.WHITE};

	.sub-category-icon-wrapper {
		width: 2rem;
		height: 2rem;
		margin-right: 0.8rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	.sub-category-name {
		color: ${colors.GREY_DS.G2};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	}

	&:hover,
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

type State = any;

class SectionsTabCarousel extends React.Component<
	{ onOverrideLazyload: () => void },
	State
> {
	state = {
		innerWrapperWidth: 0,
		activeSection: 0,
		initialSectionTopOffset: 0,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'sectionTabInfos' does not exist on type ... Remove this comment to see the full error message
		const { sectionTabInfos } = this.props;
		// @ts-expect-error TS(7034): Variable 'sectionCarouselHeights' implicitly has t... Remove this comment to see the full error message
		let sectionCarouselHeights = [];
		sectionTabInfos.map((sectionInfo: any) => {
			const { type, title } = sectionInfo;
			const constructedId = `${type}_${title.replace(/ /g, '_')}`;
			const selectionElement = document.getElementById(constructedId);
			const elementDimensionInfo =
				selectionElement?.getBoundingClientRect();
			if (elementDimensionInfo) {
				const marginBetweenSection = 48;
				const { height } = elementDimensionInfo;
				sectionCarouselHeights.push(height + marginBetweenSection);
			}
		});
		this.setState({
			innerWrapperWidth: (
				document.querySelector('.sub-category-carousel-wrapper') as any
			)?.offsetWidth,
			// @ts-expect-error TS(7005): Variable 'sectionCarouselHeights' implicitly has a... Remove this comment to see the full error message
			sectionCarouselHeights,
		});
		window.addEventListener(
			'scroll',
			debounce(this.setActionSectionTab, 0),
		);
	}

	setActionSectionTab = () => {
		// @ts-expect-error TS(2339): Property 'sectionCarouselHeights' does not exist o... Remove this comment to see the full error message
		const { sectionCarouselHeights } = this.state;
		const { type, title } = (this.props as any).sectionTabInfos[0];
		const constructedId = `${type}_${title.replace(/ /g, '_')}`;
		const selectionElement = document.getElementById(constructedId);
		const elementDimensionInfo = selectionElement?.getBoundingClientRect();
		if (elementDimensionInfo) {
			const { top } = elementDimensionInfo;
			if (top <= 248) {
				let firstElementOffset = 248 - top;
				let sectionNumber = 0;
				while (firstElementOffset > 0) {
					firstElementOffset -= sectionCarouselHeights[sectionNumber];
					sectionNumber++;
				}
				if (sectionNumber >= 1) {
					this.setState({
						activeSection: sectionNumber,
					});
				}
			} else {
				this.setState({ activeSection: 0 });
			}
		}
	};

	onSectionTabClick = async ({ type, title }: any, index: number) => {
		const { onOverrideLazyload } = this.props;
		if (onOverrideLazyload) await onOverrideLazyload();
		const constructedId = `${type}_${title.replace(/ /g, '_')}`;
		const selectionElement = document.getElementById(constructedId);
		this.setState({
			activeSection: index + 1,
		});
		window.scrollTo({
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			top: selectionElement.offsetTop - 129 - 80 - 38,
			left: 0,
			behavior: 'smooth',
		});
	};

	componentWillUnmount() {
		window.removeEventListener(
			'scroll',
			debounce(this.setActionSectionTab, 0),
		);
	}

	render() {
		const { innerWrapperWidth, activeSection } = this.state;

		// @ts-expect-error TS(2339): Property 'sectionTabInfos' does not exist on type ... Remove this comment to see the full error message
		const { sectionTabInfos, isOnCollectionsPage } = this.props;
		const isCardsArrowsRequired = innerWrapperWidth > 1200;
		const sectionTabCards = sectionTabInfos.map(
			(sectionTab: any, index: any) => {
				const { title, type, entityId, isCategory } = sectionTab;
				const id = `${type}_${title.replace(/ /g, '_')}_tabs`;
				const subCategoryCardClass = classNames({
					selected: index + 1 === activeSection,
				});
				return (
					<SectionsListItem>
						<SectionsCardCarousel
							className={subCategoryCardClass}
							key={id}
							id={id}
							onClick={() =>
								this.onSectionTabClick({ type, title }, index)
							}
							// @ts-expect-error TS(2769): No overload matches this call.
							categoryName={title}
							svgUrl={getCategoryIconUrl({
								entityId,
								isCategory,
							})}
						>
							<Conditional if={!isOnCollectionsPage}>
								<div className={'sub-category-icon-wrapper'} />
							</Conditional>
							<LSpan className={'sub-category-name'}>
								{title}
							</LSpan>
						</SectionsCardCarousel>
					</SectionsListItem>
				);
			},
		);
		const settings = {
			className: 'cities-card-list',
			innerWrapperClassName: 'sub-category-carousel-wrapper',
			isSubCategoryCarousel: true,
			isCardsArrowsRequired: isCardsArrowsRequired,
		};
		const containerClass = classNames({
			'horizontal-scroll-wrapper': true,
			'no-arrow-button-city-search': !isCardsArrowsRequired,
			'cities-list-v2-scroll-wrapper': true,
			'sections-tab-container': true,
		});
		return (
			<SectionsTabCarouselContainer className={containerClass}>
				<DynamicWidthContentCarousel {...settings}>
					{sectionTabCards}
				</DynamicWidthContentCarousel>
			</SectionsTabCarouselContainer>
		);
	}
}

export default SectionsTabCarousel;
