import React, { memo, useCallback, useMemo } from 'react';

import { strings } from 'Constants/strings';

import { DropdownSelector } from '../dropDownSelector/DropDownSelector';

interface IVariantSelectionSection {
	variants: Array<any>;
	selectedVariantId: string | null;
	onVariantSelectionSectionClick: () => void;
}

/**
 * Component for selecting a product variant.
 */
const VariantSelectionSection: React.FC<IVariantSelectionSection> = memo(
	(props: IVariantSelectionSection) => {
		const { variants, selectedVariantId, onVariantSelectionSectionClick } =
			props;

		const shouldShowVariantSelectionSection = variants?.length > 1;

		const onDropdownClick = useCallback(() => {
			if (onVariantSelectionSectionClick) {
				onVariantSelectionSectionClick();
			}
		}, [onVariantSelectionSectionClick]);

		const selectedVariant = useMemo(() => {
			if (
				!variants ||
				variants?.length === 0 ||
				!shouldShowVariantSelectionSection
			)
				return null;

			return (
				variants.find(
					(variant: any) =>
						String(variant?.variantId) ===
						String(selectedVariantId),
				) ?? null
			);
		}, [selectedVariantId, shouldShowVariantSelectionSection, variants]);

		if (!shouldShowVariantSelectionSection) {
			return null;
		}

		const variantName = selectedVariant?.tour?.variantName ?? '';

		return (
			<DropdownSelector
				selectorHeading={strings.RECOMMENDATIONS_PAGE.SELECT_PREFERENCE}
				fieldValue={variantName}
				onDropdownClick={onDropdownClick}
			/>
		);
	},
);

VariantSelectionSection.displayName = 'VariantSelectionSection';

export { VariantSelectionSection };
