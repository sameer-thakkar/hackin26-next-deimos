import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { SearchIconMobileSvg } from 'Assets/svg/feedPage';
import { ClearSvg } from 'Assets/svg/profilePage';

import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
import LP from '../common/localizedTags/localizedParagraph';

const Separator = styled.div`
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const StyledHeadingContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr 1.6rem;
	grid-row-gap: 1.6rem;
	grid-column-gap: 2.4rem;
	align-items: center;

	${Separator} {
		grid-column: 1 / 3;
	}
	.close-icon {
		${({ searchable }) =>
			searchable
				? `
			height: 2rem;
			width: 2rem;
		`
				: ``}
		grid-column: 2 / 3;
		grid-row: 1;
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
`;

const StyledLangLink = styled.a`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 1.2rem;
`;
const StyledLangItem = styled.span`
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

const StyledCircle = styled.span`
	display: inline-block;
	width: 2rem;
	height: 2rem;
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
			width: 0.8rem;
			height: 0.8rem;
			background: ${colors.WHITE};
			border-radius: 50%;
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
		}
	`}
`;

class SelectorModal extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		selection: PropTypes.string,
		selectionList: PropTypes.array,
		onSelectionChange: PropTypes.func,
		filterPredicate: PropTypes.func,
		deactivateModal: PropTypes.func,
	};

	state = {
		query: '',
	};

	onSearchInputChange = e => {
		this.setState({ query: e.target.value });
	};

	clearSearchQuery = e => {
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
			selectionList,
			heading,
			selection,
			onSelectionChange,
			filterPredicate,
			useAnchorTag,
		} = this.props;
		const { query } = this.state;
		const searchable = selectionList.length >= SEARCHABLE_MODAL_MIN_ITEMS;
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
									type='text'
									placeholder={
										strings.STICKY_FOOTER.HEADING.SEARCH
									}
									onChange={this.onSearchInputChange}
								/>
								<Conditional if={query}>
									<div
										className='clear-search'
										onClick={this.clearSearchQuery}
									>
										<ClearSvg />
									</div>
								</Conditional>
							</div>
						</div>
					</Conditional>
				</StyledHeadingContainer>
				<StyledListContainer className={`selection-list ${className}`}>
					<SelectorList
						selection={selection}
						selectionList={selectionList}
						onSelectionChange={onSelectionChange}
						filterPredicate={filterPredicate}
						query={query}
						useAnchorTag={useAnchorTag}
					/>
				</StyledListContainer>
			</div>
		);
	}
}

const SelectorList = props => {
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
				<LP>
					{strings.formatString(
						strings.SEARCH_LIST_PAGE.NOTHING_FOUND,
						query,
					)}
				</LP>
			);
		}
	}
	return filteredList.map(details => {
		const { selectionText, selectionCode, Icon, selectionLink, htmlText } =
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
							e.preventDefault() && e.stopPropagation();
							return false;
						}}
					>
						{Icon ? <Icon className='icon' /> : null}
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

export default SelectorModal;
