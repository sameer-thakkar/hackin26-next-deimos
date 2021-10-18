/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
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

/* Styled Components */
const SubCategoryCarouselContainer = styled.div`
	display: flex;
	overflow-x: scroll;
	padding: 0 1.8rem;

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

const SubCategoryCardContainer = styled.a`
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
		text-decoration: none;
	}

	.sub-category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		white-space: nowrap;
	}

	&.selected {
		background: ${colors.PURPS_LEVEL_10};
		border: 1px solid ${colors.PURPS_LEVEL_10};

		.sub-category-name {
			color: ${colors.PURPS};
		}
	}
`;

interface Props {
	categoriesAndSubCategoriesInfo: any;
	selectedCategoryId: number;
	subCategoryCarousel: boolean;
	cityCode: string;
	subCategoryId: number;
	isSubCategoryPage: boolean;
}

const SubCategoryCarouselElement = (props: Props) => {
	const {
		categoriesAndSubCategoriesInfo,
		selectedCategoryId,
		subCategoryId,
		isSubCategoryPage,
	} = props;
	const subCategoriesInfo = getSubCategoriesInfoByCategoryId(
		categoriesAndSubCategoriesInfo,
		selectedCategoryId,
	);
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
	return (
		<SubCategoryCarouselContainer>
			{subCollectionCards}
		</SubCategoryCarouselContainer>
	);
};

const mapStateToProps = (state, ownProps) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
});

const SubCategoryCarousel = connect(mapStateToProps)(
	SubCategoryCarouselElement,
);

export default SubCategoryCarousel;
