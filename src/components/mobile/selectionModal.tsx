import React from 'react';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';
import SelectorModal from 'Components/mobile/selectorModal';

import { ChevronDownSvg } from 'Assets/svg/product';

import { filterPredicateFactory } from 'Utils/gen';

import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';
import { strings } from 'Constants/strings';

type Props = {
	className?: string;
	SelectedIcon?: (...args: any[]) => any;
	selectedValue?: string;
	selectedLabel?: string;
	options?: any[];
	onChange?: (...args: any[]) => any;
	toggleBookButton?: (...args: any[]) => any;
	prefixSvg?: (...args: any[]) => any;
	forceValidate?: boolean;
	heading?: any;
};

const SelectionModal = ({
	className,
	SelectedIcon,
	selectedValue,
	selectedLabel,
	options,
	onChange,
	forceValidate,
	toggleBookButton,
	heading,
}: Props) => {
	const [isModalActive, toggleModalActivation] = React.useState(false);
	const onSelectionChange = (selection: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onChange(selection);
		toggleModalActivation(false);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
						// @ts-expect-error TS(2532): Object is possibly 'undefined'.
						options.length >= SEARCHABLE_MODAL_MIN_ITEMS
							? 'searchable'
							: ''
					}
					contentClassName='popup-content'
					onRequestClose={() => {
						toggleModalActivation(false);
						// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								toggleBookButton();
							}}
							// @ts-expect-error TS(2769): No overload matches this call.
							heading={heading}
						/>
					</div>
				</Modal>
			</Conditional>
		</div>
	);
};

export default SelectionModal;
