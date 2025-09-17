import React, { memo } from 'react';

import { strings } from 'Constants/strings';

import { DropdownSelector } from '../dropDownSelector/DropDownSelector';

interface IPaxSelectionSection {
	formattedPaxString: string | null;
	onPaxSelectionSectionClicked: () => void;
}

const PaxSelectionSection: React.FC<IPaxSelectionSection> = memo(
	(props: IPaxSelectionSection) => {
		const { onPaxSelectionSectionClicked, formattedPaxString } = props;
		const isFormattedPaxStringFalsy =
			formattedPaxString === '' || !formattedPaxString;

		return (
			<DropdownSelector
				selectorHeading={'Add guests'}
				fieldValue={
					isFormattedPaxStringFalsy
						? strings.RECOMMENDATIONS_PAGE.ADD_GUESTS
						: formattedPaxString
				}
				onDropdownClick={onPaxSelectionSectionClicked}
			/>
		);
	},
);

PaxSelectionSection.displayName = 'PaxSelectionSection';

export { PaxSelectionSection };
