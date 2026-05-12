import React, { Component } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LH3 from 'Components/common/localizedTags/localizedHeading3';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { CloseSVGIcon, SearchIconMobileSvg } from 'Assets/svg/feedPage';

import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
import LP from '../common/localizedTags/localizedParagraph';

const Separator = styled.div`
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const StyledHeadingContainer = styled.div<{ searchable?: boolean }>`
	display: grid;
	grid-template-columns: 1fr 1rem;
	grid-row-gap: 1rem;
	grid-column-gap: 1.5rem;
	align-items: center;

	${Separator} {
		grid-column: 1 / 3;
	}
	.close-icon {
		${({ searchable }) =>
			searchable
				? `
            height: 1rem;
            width: 1rem;
            color: ${colors.GREY.G3};
		`
				: ``}
		grid-column: 2 / 3;
		grid-row: 1;
	}
	.modal-header {
		margin-bottom: 0.5rem;

		.search-bar .clear-search {
			height: 1rem;
			width: 1rem;

			svg path {
				fill: ${colors.GREY_DS.G2};
			}
		}

		input#currency-search-box {
			color: ${colors.GREY_DS.G2};

			&::placeholder {
				color: ${colors.GREY_DS.G3};
			}
		}
	}
`;

const HeadingText = styled.div`
	grid-column: 1 / 2;
	justify-self: left;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

const StyledListContainer = styled.ul`
	&.payment-method-selector {
		.selection-list-item {
			span {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			}
		}
	}

	.not-found-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G2};
	}

	.selection-list-item:last-child {
		border-bottom: none !important;
	}

	&.multiple-selection-list {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		row-gap: 0.75rem;

		.first-list-heading {
			padding-top: 0.9375rem;
		}

		li:last-child {
			border-bottom: 0px !important;
		}
	}
`;

const StyledLangLink = styled.a`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 0.75rem;
`;
const StyledLangItem = styled.span<{ $isActive?: boolean }>`
	display: flex;
	flex-direction: row;
	align-items: center;
	color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G3};

	span {
		color: ${({ $isActive }) =>
			$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
		font-weight: 500 !important;
		margin-right: 4px;
	}
`;

const StyledCircle = styled.span<{ selected?: boolean }>`
	display: inline-block;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 50%;
	border: 1px solid ${colors.GREY.C4};
	position: relative;

	&:hover {
		border-color: ${colors.PURPS};
	}

	${({ selected }) =>
		selected &&
		`
		background: ${colors.PURPS};
        border: none;
        &:before {
            content: '';
            width: 0.5rem;
            height: 0.5rem;
            background: ${colors.WHITE};
			border-radius: 50%;
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
		}
	`}
`;
const StyledListHeading = styled.span`
	display: block;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY_DS.G2};
`;
type TSelectorModalOwnProps = {
	className?: string;
	selection?: string;
	selectionList?: any[];
	secondarySelectionList?: any[];
	primaryListHeading?: string;
	secondaryListHeading?: string;
	onSelectionChange?: (...args: any[]) => any;
	filterPredicate?: (...args: any[]) => any;
	filterPredicateFactory?: (...args: any[]) => any;
	deactivateModal?: (...args: any[]) => any;
};

type SelectorModalProps = TSelectorModalOwnProps & {
	intl: TIntlAdapter;
};

type SelectorModalState = any;

class SelectorModalInner extends Component<
	SelectorModalProps,
	SelectorModalState
> {
	state = {
		query: '',
	};

	onSearchInputChange = (e: any) => {
		this.setState({ query: e.target.value });
	};

	clearSearchQuery = (e: any) => {
		const closeButton = e.currentTarget;
		if (closeButton) {
			const searchInputNode =
				closeButton.parentNode.querySelector('input');
			if (searchInputNode) {
				searchInputNode.value = '';
				this.setState({ query: '' });
			}
		}
	};

	render() {
		const {
			className,
			deactivateModal,
			intl,
			selectionList = [],
			secondarySelectionList = [],
			primaryListHeading,
			secondaryListHeading,
			// @ts-expect-error TS(2339): Property 'heading' does not exist on type 'Readonl... Remove this comment to see the full error message
			heading,
			selection,
			onSelectionChange,
			filterPredicate,
			filterPredicateFactory,
			// @ts-expect-error TS(2339): Property 'useAnchorTag' does not exist on type 'Re... Remove this comment to see the full error message
			useAnchorTag,
		} = this.props;
		const { query } = this.state;

		const searchable =
			selectionList.length + secondarySelectionList.length >=
			SEARCHABLE_MODAL_MIN_ITEMS;
		const multipleList =
			selectionList.length && secondarySelectionList.length;
		return (
			<div className={`selector-modal ${className || ''}`}>
				<StyledHeadingContainer searchable={searchable}>
					<Conditional if={heading}>
						<HeadingText>{heading}</HeadingText>
						<Separator className='mb-2' />
					</Conditional>
					<CloseIcon
						onClick={deactivateModal}
						className='close-icon'
					/>

					<Conditional if={searchable}>
						<div className='modal-header'>
							<div className='search-bar'>
								<SearchIconMobileSvg className='search-icon' />
								<input
									id='currency-search-box'
									type='text'
									placeholder={intl.t(
										'STICKY_FOOTER.HEADING.SEARCH',
									)}
									aria-label={intl.t(
										'STICKY_FOOTER.HEADING.SEARCH',
									)}
									onChange={this.onSearchInputChange}
								/>

								<Conditional if={query}>
									<div onClick={this.clearSearchQuery}>
										<CloseSVGIcon className='clear-search' />
									</div>
								</Conditional>
							</div>
						</div>
					</Conditional>
				</StyledHeadingContainer>
				{query ? (
					<StyledListContainer
						className={`selection-list ${className}`}
					>
						<SelectorList
							selection={selection}
							selectionList={[
								...selectionList,
								...secondarySelectionList,
							]}
							onSelectionChange={onSelectionChange}
							filterPredicate={
								filterPredicate ?? filterPredicateFactory?.()
							}
							query={query}
							useAnchorTag={useAnchorTag}
						/>
					</StyledListContainer>
				) : (
					<>
						<Conditional if={!multipleList}>
							<StyledListContainer
								className={`selection-list ${className}`}
							>
								<SelectorList
									selection={selection}
									selectionList={selectionList}
									onSelectionChange={onSelectionChange}
									filterPredicate={filterPredicate}
									query={query}
									useAnchorTag={useAnchorTag}
								/>
							</StyledListContainer>
						</Conditional>
						<Conditional if={multipleList}>
							<StyledListContainer
								className={`selection-list multiple-selection-list ${className}`}
							>
								<Conditional if={!!selectionList}>
									<div>
										<StyledListHeading className='block first-list-heading'>
											<LH3>{primaryListHeading}</LH3>
										</StyledListHeading>
										<SelectorList
											selection={selection}
											selectionList={selectionList}
											onSelectionChange={
												onSelectionChange
											}
											filterPredicate={filterPredicateFactory?.()}
											query={query}
											useAnchorTag={useAnchorTag}
										/>
									</div>
								</Conditional>
								<Conditional if={!!secondarySelectionList}>
									<div>
										<StyledListHeading className='block'>
											<LH3>{secondaryListHeading}</LH3>
										</StyledListHeading>
										<SelectorList
											selection={selection}
											selectionList={
												secondarySelectionList
											}
											onSelectionChange={
												onSelectionChange
											}
											filterPredicate={filterPredicateFactory?.()}
											query={query}
											useAnchorTag={useAnchorTag}
										/>
									</div>
								</Conditional>
							</StyledListContainer>
						</Conditional>
					</>
				)}
			</div>
		);
	}
}

const SelectorList = (props: any) => {
	const intl = useIntlAdapter();
	const {
		selection,
		selectionList,
		onSelectionChange,
		filterPredicate,
		query,
		useAnchorTag,
	} = props;

	let filteredList = selectionList;
	if (query) {
		filteredList = filterPredicate({ query, list: selectionList });
		if (!filteredList.length && !filteredList.length) {
			return (
				<LP className='not-found-text'>
					{intl.t('SEARCH_LIST_PAGE.NO_RESULT_FOUND')}
				</LP>
			);
		}
	}
	return filteredList.map((details: any) => {
		const { selectionText, selectionCode, selectionLink, htmlText } =
			details;
		if (!selectionText || !selectionCode) return null;
		const currentSelection = selection === selectionCode;
		const listItemClass = `selection-list-item ${
			currentSelection ? 'current-selection' : ''
		}`;
		return (
			<li
				key={selectionCode}
				className={listItemClass}
				onClick={() => onSelectionChange(selectionCode)}
			>
				{useAnchorTag ? (
					<StyledLangLink
						className='selection-text lang-container'
						href={selectionLink}
						onClick={e => {
							// @ts-expect-error TS(1345): An expression of type 'void' cannot be tested for ... Remove this comment to see the full error message
							e.preventDefault() && e.stopPropagation();
							return false;
						}}
					>
						{selectionText}
					</StyledLangLink>
				) : (
					<StyledLangItem
						$isActive={currentSelection}
						className='selection-text'
					>
						{htmlText || selectionText}
					</StyledLangItem>
				)}
				<StyledCircle selected={currentSelection} />
			</li>
		);
	});
};

const SelectorModalWithIntl = (props: TSelectorModalOwnProps) => {
	const intl = useIntlAdapter();
	return <SelectorModalInner {...props} intl={intl} />;
};

export default SelectorModalWithIntl;
