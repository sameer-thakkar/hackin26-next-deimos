import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';
import LP from '../common/localizedTags/localizedParagraph';
import { CheckIconSvg } from 'Assets/svg/alert';
import { SearchIconMobileSvg } from 'Assets/svg/feedPage';
import { ClearSvg, CloseSvg } from 'Assets/svg/profilePage';
import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';

class SelectorModal extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		selection: PropTypes.string.isRequired,
		selectionList: PropTypes.array.isRequired,
		onSelectionChange: PropTypes.func.isRequired,
		filterPredicate: PropTypes.func.isRequired,
		deactivateModal: PropTypes.func.isRequired,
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
			if (!filteredList.length) {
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
			const { selectionText, selectionCode, Icon } = details;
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
					<span className='selection-text'>{selectionText}</span>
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
		const { className, deactivateModal, selectionList } = this.props;
		const { query } = this.state;
		const searchable =
			selectionList.length >= SEARCHABLE_MODAL_MIN_ITEMS ||
			selectionList.size >= SEARCHABLE_MODAL_MIN_ITEMS;
		return (
			<div className={`selector-modal ${className || ''}`}>
				<div className='modal-header'>
					<Conditional if={searchable}>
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
					</Conditional>
					<div className='close-modal' onClick={deactivateModal}>
						<CloseSvg className='close-icon' />
					</div>
				</div>
				<ul className='selection-list'>{this.getFilteredList()}</ul>
			</div>
		);
	}
}

export default SelectorModal;
