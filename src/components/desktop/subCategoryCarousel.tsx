import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';

import {
	getCategoriesAndSubCategoriesInfo,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import { ALL_SUB_CATEGORIES } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
		padding: 2px 0;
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

const SubCategoryCardContainer = styled.div<{ svgUrl?: string }>`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 1.1rem 1.5rem;
	border-radius: 0.4rem;
	background: ${colors.WHITE};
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
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		.sub-category-icon-wrapper {
			background-color: ${colors.PURPS};
		}
	}

	&:focus {
		background: ${colors.GREY.E2};
	}
`;

const LinkContainer = styled.li`
	margin-right: 1.2rem;

	&:last-child {
		margin-right: 0;
	}
`;

type SubCategoryCarouselElementState = any;

class SubCategoryCarouselElement extends React.Component<
	{},
	SubCategoryCarouselElementState
> {
	state = {
		innerWrapperWidth: 0,
	};
	componentDidMount() {
		this.setState({
			innerWrapperWidth: (
				document.querySelector('.sub-category-carousel-wrapper') as any
			).offsetWidth,
		});
	}

	render() {
		const {
			// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
			categoriesAndSubCategoriesInfo,
			// @ts-expect-error TS(2339): Property 'selectedCategoryId' does not exist on ty... Remove this comment to see the full error message
			selectedCategoryId,
			// @ts-expect-error TS(2339): Property 'subCategoryId' does not exist on type 'R... Remove this comment to see the full error message
			subCategoryId,
			// @ts-expect-error TS(2339): Property 'isSubCategoryPage' does not exist on typ... Remove this comment to see the full error message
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
				<LinkContainer key={id}>
					<Link href={as} passHref>
						<SubCategoryCardContainer
							className={subCategoryCardClass}
							as={'a'}
							svgUrl={getCategoryIconUrl({ entityId: id })}
						>
							{id !== ALL_SUB_CATEGORIES && (
								<div className={'sub-category-icon-wrapper'} />
							)}
							<LSpan className={'sub-category-name'}>
								{name}
							</LSpan>
						</SubCategoryCardContainer>
					</Link>
				</LinkContainer>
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
				<DynamicWidthContentCarousel {...settings}>
					{subCollectionCards}
				</DynamicWidthContentCarousel>
			</SubCategoryCarouselContainer>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
});

const SubCategoryCarousel = connect(mapStateToProps)(
	SubCategoryCarouselElement,
);

(SubCategoryCarousel as any).propTypes = {
	renderImagesInServer: PropTypes.bool,
	showAllCards: PropTypes.bool,
	noOfCards: PropTypes.number,
	showAlphabetically: PropTypes.bool,
};

(SubCategoryCarousel as any).defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default SubCategoryCarousel;
