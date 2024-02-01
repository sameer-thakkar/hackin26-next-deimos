import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import classNames from 'classnames';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import { EntityIconActiveStyles } from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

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
	display: flex;
	overflow-x: scroll;
	padding: 0.2rem 1.8rem;

	&::-webkit-scrollbar {
		width: 0;
		height: 0;
	}
`;

const SubCategoryCardContainer = styled.a`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.7rem 1.1rem;
	border-radius: 0.4rem;
	background: ${colors.WHITE};
	margin-right: 0.8rem;
	cursor: pointer;

	.sub-category-name {
		color: ${colors.GREY['44']};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	&:active,
	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		.sub-category-icon img {
			${EntityIconActiveStyles}
		}
	}

	&:last-child {
		margin-right: 0;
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
		const isSelected = isSubCategoryPage
			? Number(id) === Number(subCategoryId)
			: id === ALL_SUB_CATEGORIES;
		const subCategoryCardClass = classNames({
			selected: isSelected,
		});
		return (
			<Link href={as} key={id} passHref>
				<SubCategoryCardContainer
					className={subCategoryCardClass}
					as={'a'}
				>
					<Conditional if={id !== ALL_SUB_CATEGORIES}>
						<CategorySubCategoryIcon
							isActive={isSelected}
							isCategory={false}
							svgUrl={getCategoryIconUrl({ entityId: id })}
							name={name}
							className={'sub-category-icon'}
						/>
					</Conditional>
					<LSpan className={'sub-category-name'}>{name}</LSpan>
				</SubCategoryCardContainer>
			</Link>
		);
	});
	return (
		<SubCategoryCarouselContainer>
			{subCollectionCards}
		</SubCategoryCarouselContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
});

const SubCategoryCarousel = connect(mapStateToProps)(
	SubCategoryCarouselElement,
);

export default SubCategoryCarousel;
