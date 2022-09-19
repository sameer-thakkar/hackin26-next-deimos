/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Utilities */
import {
	getCategoriesAndSubCategoriesInfo,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';

/* Constants */
import { ALL_SUB_CATEGORIES } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const SubCategoryCarouselContainer = styled.div`
	margin: 2.4em 0 3.2em 0;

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

	.sub-category-filters-link {
		&:first-child {
			margin-left: 0;
		}

		&:last-child {
			margin-right: 0;
		}
	}
`;

const SubCategoryCardContainer = styled.div`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 1.1rem 1.5rem;
	border-radius: 0.4rem;
	background: ${colors.WHITE};
	margin-right: 1.2rem;
	cursor: pointer;

	.sub-category-name {
		color: ${colors.GREY['44']};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	}

	.sub-category-icon-wrapper {
		width: 2rem;
		height: 2rem;
		margin-right: 0.8rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	&:hover,
	&.selected {
		background: ${colors.PURPS_LEVEL_10};
		border: 1px solid ${colors.PURPS_LEVEL_10};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		.sub-category-icon-wrapper {
			background-color: ${colors.PURPS};
		}
	}

	&:last-child {
		margin-right: 0;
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

	render() {
		const {
			categoriesAndSubCategoriesInfo,
			selectedCategoryId,
			subCategoryId,
			isSubCategoryPage,
		} = this.props;
		const { innerWrapperWidth } = this.state;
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
					svgUrl={getCategoryIconUrl({ categoryName: name })}
				>
					{id !== ALL_SUB_CATEGORIES && (
						<div className={'sub-category-icon-wrapper'} />
					)}
					<LSpan className={'sub-category-name'}>{name}</LSpan>
				</SubCategoryCardContainer>
			);
		});
		const settings = {
			className: 'cities-card-list',
			innerWrapperClassName: 'sub-category-carousel-wrapper',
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
					<DynamicWidthContentCarousel {...settings}>
						{subCollectionCards}
					</DynamicWidthContentCarousel>
				</Conditional>
				<Conditional if={!isCardsArrowsRequired}>
					<DynamicWidthContentCarousel {...settings}>
						{subCollectionCards}
					</DynamicWidthContentCarousel>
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
