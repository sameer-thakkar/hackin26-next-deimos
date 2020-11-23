import React from 'react';
import PropTypes from 'prop-types';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ChevronDownSvg } from 'Assets/svg/product';
import { strings } from 'Constants/strings';
import Modal from 'Components/common/modal';
import SelectorModal from 'Components/mobile/selectorModal';
import { filterPredicateFactory } from 'Utils/gen';
import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';

const SelectionModal = ({
	className,
	SelectedIcon,
	selectedValue,
	selectedLabel,
	options,
	onChange,
	forceValidate,
	toggleBookButton,
}) => {
	const [isModalActive, toggleModalActivation] = React.useState(false);
	const onSelectionChange = selection => {
		onChange(selection);
		toggleModalActivation(false);
		toggleBookButton();
	};
	const showError = forceValidate && !selectedValue && !isModalActive;
	return (
		<div
			className={`selection-modal ${className || ''} ${
				isModalActive ? 'modal-open' : ''
			} ${showError ? 'error' : ''}`}
		>
			<div
				className='selection-wrapper modal-item'
				onClick={() => {
					toggleModalActivation(!isModalActive);
					toggleBookButton();
				}}
			>
				{SelectedIcon ? <SelectedIcon className='icon' /> : null}
				<div className='current-selection'>
					<LSpan>
						{selectedLabel ||
							selectedValue ||
							strings.SELECT_OPTION}
					</LSpan>
				</div>
				<ChevronDownSvg className='down-arrow' />
			</div>
			<Conditional if={showError}>
				<div className='error-tooltip'>
					<LSpan>{strings.PLEASE_SELECT}</LSpan>
				</div>
			</Conditional>
			<Conditional if={options}>
				<Modal
					open={isModalActive}
					containerClassName={
						options.length >= SEARCHABLE_MODAL_MIN_ITEMS
							? 'searchable'
							: ''
					}
					contentClassName='popup-content'
					onRequestClose={() => {
						toggleModalActivation(false);
						toggleBookButton();
					}}
				>
					<div className='modal-content'>
						<SelectorModal
							className='payment-method-selector'
							selection={selectedValue}
							selectionList={options}
							onSelectionChange={onSelectionChange}
							filterPredicate={filterPredicateFactory()}
							deactivateModal={() => {
								toggleModalActivation(false);
								toggleBookButton();
							}}
						/>
					</div>
				</Modal>
			</Conditional>
		</div>
	);
};

SelectionModal.propTypes = {
	className: PropTypes.string,
	SelectedIcon: PropTypes.func,
	selectedValue: PropTypes.string.isRequired,
	selectedLabel: PropTypes.string.isRequired,
	options: PropTypes.array.isRequired,
	onChange: PropTypes.func.isRequired,
	toggleBookButton: PropTypes.func.isRequired,
	prefixSvg: PropTypes.func,
	forceValidate: PropTypes.bool,
};

export default SelectionModal;
