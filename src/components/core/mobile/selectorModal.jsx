import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from 'Components/core/common/embedSVG';
import AlertSVG from 'Static/svg/alert.svg';
import SearchSVG from 'Static/svg/feed-page.svg';
import SelectorSVG from 'Static/svg/profile-page.svg';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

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
		}
		if (!filteredList.length) {
			return (
				<LP>
					Nothing found for <b>{query}</b>
				</LP>
			);
		}
		return filteredList.map(({ selectionText, selectionCode }) => {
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
					<span className='selection-text'>{selectionText}</span>
					<span className='selected-check'>
						<Conditional if={currentSelection}>
							<EmbedSVG path={AlertSVG} symbolID='checkIcon' />
						</Conditional>
					</span>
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
		const { className, deactivateModal } = this.props;
		const { query } = this.state;
		return (
			<div className={`selector-modal ${className || ''}`}>
				<div className='modal-header'>
					<div className='search-bar'>
						<EmbedSVG
							className='search-icon'
							path={SearchSVG}
							symbolID='search-icon-mobile'
						/>
						<input
							type='text'
							placeholder={strings.STICKY_FOOTER.HEADING.SEARCH}
							onChange={this.onSearchInputChange}
						/>
						<Conditional if={query}>
							<div
								className='clear-search'
								onClick={this.clearSearchQuery}
							>
								<EmbedSVG path={SelectorSVG} symbolID='clear' />
							</div>
						</Conditional>
					</div>
					<div className='close-modal' onClick={deactivateModal}>
						<EmbedSVG
							className='close-icon'
							path={SelectorSVG}
							symbolID='close'
						/>
					</div>
				</div>
				<ul className='selection-list'>{this.getFilteredList()}</ul>
			</div>
		);
	}
}

export default SelectorModal;
