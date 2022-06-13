/* Node Dependencies */
import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LateralCarousel from 'Components/common/lateralCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Utilities */
import { debounce } from 'Utils/gen';

/* Constants */

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const NUM_OF_SLIDING_ELEMENT = 3;

/* Styled Components */
const SectionsTabCarouselContainer = styled.div`
	width: 100%;
	margin: 0 auto;
	padding: 4em 0;
	position: sticky;
	top: 12.8em;
	background: ${colors.WHITE};
	z-index: 99;

	.cities-card-list {
		width: 120rem;
		margin: 0 auto;
	}

	.prev-button-wrapper {
		left: 0;
		top: 1.8em;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 1.8em;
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

const SectionsCardCarousel = styled.div`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.8rem 1.2rem;
	border-radius: 0.4em;
	background: ${colors.WHITE};
	margin: 0 0.6em;
	cursor: pointer;

	&.sub-category-filters-link {
		font-size: 10px;
		line-height: 1em;
		text-decoration: none;
	}

	.sub-category-name {
		color: ${colors.GREY['44']};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	&:hover,
	&.selected {
		background: ${colors.PURPS_LEVEL_10};
		border: 1px solid ${colors.PURPS_LEVEL_10};

		.sub-category-name {
			color: ${colors.PURPS};
		}
	}
`;

class SectionsTabCarousel extends React.Component {
	state = {
		innerWrapperWidth: 0,
		activeSection: 0,
		initialSectionTopOffset: 0,
	};
	componentDidMount() {
		const { sectionTabInfos } = this.props;
		let sectionCarouselHeights = [];
		sectionTabInfos.map(sectionInfo => {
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
			innerWrapperWidth: document.querySelector(
				'.sub-category-carousel-wrapper',
			)?.offsetWidth,
			sectionCarouselHeights,
		});
		window.addEventListener(
			'scroll',
			debounce(this.setActionSectionTab, 0),
		);
	}

	setActionSectionTab = () => {
		const { sectionCarouselHeights } = this.state;
		const { type, title } = this.props.sectionTabInfos[0];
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
			}
		}
	};

	onSectionTabClick = ({ type, title }) => {
		const constructedId = `${type}_${title.replace(/ /g, '_')}`;
		const selectionElement = document.getElementById(constructedId);
		window.scrollTo({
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
		const { sectionTabInfos } = this.props;
		const isCardsArrowsRequired = innerWrapperWidth > 1200;
		const sectionTabCards = sectionTabInfos.map((sectionTab, index) => {
			const { title, type } = sectionTab;
			const id = `${type}_${title.replace(/ /g, '_')}_tabs`;
			const subCategoryCardClass = classNames({
				'sub-category-filters-link': true,
				selected: index + 1 === activeSection,
			});
			return (
				<SectionsCardCarousel
					className={subCategoryCardClass}
					key={id}
					id={id}
					onClick={() => this.onSectionTabClick({ type, title })}
				>
					<LSpan className={'sub-category-name'}>{title}</LSpan>
				</SectionsCardCarousel>
			);
		});
		const settings = {
			className: 'cities-card-list',
			innerWrapperClassName: 'sub-category-carousel-wrapper',
			elementsToSlide: NUM_OF_SLIDING_ELEMENT,
			elementsToShow: 7,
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
				<LateralCarousel {...settings}>
					{sectionTabCards}
				</LateralCarousel>
			</SectionsTabCarouselContainer>
		);
	}
}

export default SectionsTabCarousel;
