
import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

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
	padding: 0 1.8rem;

	&::-webkit-scrollbar {
		width: 0;
		height: 0;
	}
`;

const SubCategoryCardContainer = styled.a<{ svgUrl: string }>`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.7rem 1.1rem;
	border-radius: 0.4rem;
	background: ${colors.WHITE};
	margin-right: 0.8rem;
	cursor: pointer;

	.sub-category-icon-wrapper {
		width: 1.6rem;
		height: 1.6rem;
		margin-right: 0.8rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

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

		.sub-category-icon-wrapper {
			background: ${colors.PURPS};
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
		const subCategoryCardClass = classNames({
			selected: isSubCategoryPage
				? Number(id) === Number(subCategoryId)
				: id === ALL_SUB_CATEGORIES,
		});
		return (
			<Link href={as} key={id} passHref>
				<SubCategoryCardContainer
					className={subCategoryCardClass}
					as={'a'}
					svgUrl={getCategoryIconUrl({ entityId: id })}
				>
					<Conditional if={id !== ALL_SUB_CATEGORIES}>
						<div className='sub-category-icon-wrapper' />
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
