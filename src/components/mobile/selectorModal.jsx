import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';
import LP from '../common/localizedTags/localizedParagraph';
import { CheckIconSvg } from 'Assets/svg/alert';
import { SearchIconMobileSvg } from 'Assets/svg/feedPage';
import { ClearSvg } from 'Assets/svg/profilePage';
import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import { CloseIcon } from 'Assets/svg/checkout';

const Separator = styled.div`
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const HeadingContainer = styled.div`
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

const ListContainer = styled.ul`
	&&.payment-method-selector {
		.selection-list-item {
			span {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			}
		}
	}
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

	getFilteredList = () => {
		const {
			selection,
			selectionList,
			onSelectionChange,
			filterPredicate,
		} = this.props;
		const { query } = this.state;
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
			const {
				selectionText,
				selectionCode,
				Icon,
				selectionLink,
			} = details;
			if (!selectionText || !selectionCode) return null;
			const currentSelection = selection === selectionCode;
			return (
				<li
					key={selectionCode}
					className={`selection-list-item ${
						currentSelection ? 'current-selection' : ''
					}`}
					onClick={() => onSelectionChange(selectionCode)}
				>
					{Icon ? <Icon className='icon' /> : null}
					{this.props.useAnchorTag ? (
						<a
							className='selection-text'
							href={selectionLink}
							onClick={e => {
								e.preventDefault() && e.stopPropagation();
								return false;
							}}
						>
							{selectionText}
						</a>
					) : (
						<span className='selection-text'>{selectionText}</span>
					)}

					<Conditional if={currentSelection}>
						<CheckIconSvg className='selected-check' />
					</Conditional>
				</li>
			);
		});
	};

	clearSearchQuery = e => {
		const closeButton = e.currentTarget;
		if (closeButton) {
			const searchInputNode = closeButton.parentNode.querySelector(
				'input',
			);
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
		} = this.props;
		const { query } = this.state;
		const searchable =
			selectionList.length >= SEARCHABLE_MODAL_MIN_ITEMS ||
			selectionList.length >= SEARCHABLE_MODAL_MIN_ITEMS;
		return (
			<div className={`selector-modal ${className || ''}`}>
				<HeadingContainer searchable={searchable}>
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
				</HeadingContainer>

				<ListContainer className={`selection-list ${className}`}>
					{this.getFilteredList()}
				</ListContainer>
			</div>
		);
	}
}

export default SelectorModal;
