/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import CircularList from 'Components/common/circularList';
import ArrowButtonList from 'Components/common/arrowButtonList';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Utilities */
import {
	getCategoriesAndSubCategoriesInfo,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';

/* Constants */
import { ALL_SUB_CATEGORIES } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const NUM_OF_SLIDING_ELEMENT = 2;

/* Styled Components */
const SubCategoryCarouselContainer = styled.div`
	margin: 2.4em 0 4.8em 0;
	width: 89.4em;
	.prev-button-wrapper {
		left: 0;
		top: 1.6em;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}
	.next-button-wrapper {
		right: 0;
		top: 1.6em;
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

const SubCategoryCardContainer = styled.div`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.8em 1.2em;
	border-radius: 0.4em;
	background: ${colors.WHITE};
	margin: 0 0.6em;
	cursor: pointer;
	&.sub-category-filters-link {
		font-size: 10px;
		line-height: 1em;
	}
	.sub-category-name {
		color: ${colors.GREY['44']};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
	&:hover,
	&.selected {
		background: ${colors.WISP_PINK};
		border: 1px solid ${colors.WISP_PINK};
		.sub-category-name {
			color: ${colors.PINK};
		}
	}
`;

class SubCategoryCarouselElement extends React.Component {
	state = {
		innerWrapperWidth: 0,
	};
	componentDidMount() {
		this.setState({
			innerWrapperWidth: document.querySelector(
				'.sub-category-carousel-wrapper',
			).offsetWidth,
		});
		const subCategoryCarouselDom = document.querySelectorAll(
			'.sub-category-filters-link',
		);
		let initialOffset = 0;
		if (subCategoryCarouselDom) {
			initialOffset += subCategoryCarouselDom[0].offsetWidth;
			initialOffset += subCategoryCarouselDom[1].offsetWidth;
			initialOffset += 24;
			initialOffset -= 32;
		}
		this.setState({
			initialOffset,
		});
	}

	onNext = () => {
		if (this.nextCallback) {
			this.nextCallback();
		}
	};

	onPrev = () => {
		if (this.prevCallback) {
			this.prevCallback();
		}
	};

	registerNext = func => {
		this.nextCallback = func;
	};

	registerPrev = func => {
		this.prevCallback = func;
	};

	render() {
		const {
			categoriesAndSubCategoriesInfo,
			selectedCategoryId,
			subCategoryId,
			isSubCategoryPage,
		} = this.props;
		const { innerWrapperWidth, initialOffset } = this.state;
		const subCategoriesInfo = getSubCategoriesInfoByCategoryId(
			categoriesAndSubCategoriesInfo,
			selectedCategoryId,
		);
		const isCardsArrowsRequired = innerWrapperWidth > 894;
		const subCollectionCards = subCategoriesInfo.map(subCategory => {
			const { name, as, id } = subCategory;
			const subCategoryCardClass = classNames({
				'sub-category-filters-link': true,
				selected: isSubCategoryPage
					? Number(id) === Number(subCategoryId)
					: id === ALL_SUB_CATEGORIES,
			});
			return (
				<SubCategoryCardContainer
					className={subCategoryCardClass}
					as={'a'}
					href={as}
					key={id}
				>
					<LSpan className={'sub-category-name'}>{name}</LSpan>
				</SubCategoryCardContainer>
			);
		});
		const settings = {
			className: 'cities-card-list',
			innerWrapperClassName: 'sub-category-carousel-wrapper',
			elementsToSlide: NUM_OF_SLIDING_ELEMENT,
			elementsToShow: 7,
			registerNext: this.registerNext,
			registerPrev: this.registerPrev,
			numberOfSlidingElementWidth: initialOffset,
			isSubCategoryCarousel: true,
		};
		const containerClass = classNames({
			'horizontal-scroll-wrapper': true,
			'no-arrow-button-city-search': !isCardsArrowsRequired,
			'cities-list-v2-scroll-wrapper': true,
		});
		return (
			<SubCategoryCarouselContainer className={containerClass}>
				<Conditional if={isCardsArrowsRequired}>
					<ArrowButtonList
						onNext={this.onNext}
						onPrev={this.onPrev}
						isSubCategoryCarousel
					>
						<CircularList {...settings}>
							{subCollectionCards}
						</CircularList>
					</ArrowButtonList>
				</Conditional>
				<Conditional if={!isCardsArrowsRequired}>
					<CircularList {...settings}>
						{subCollectionCards}
					</CircularList>
				</Conditional>
			</SubCategoryCarouselContainer>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
});

const SubCategoryCarousel = connect(mapStateToProps)(
	SubCategoryCarouselElement,
);

SubCategoryCarousel.propTypes = {
	renderImagesInServer: PropTypes.bool,
	showAllCards: PropTypes.bool,
	noOfCards: PropTypes.number,
	showAlphabetically: PropTypes.bool,
};

SubCategoryCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default SubCategoryCarousel;
