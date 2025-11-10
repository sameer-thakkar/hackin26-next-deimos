import type { ButtonHTMLAttributes } from 'react';
import React, { forwardRef, useMemo } from 'react';

import { Icon, Text } from '@headout/eevee';
import Customise from '@headout/onix/web/ui/stroke/miscellaneous/Customise';
import { cx } from '@headout/pixie/css';

import { sortTriggerStyles } from './styles';

export type SortTriggerProps = {
	triggerLabel?: string;
	selectedText: string;
	chevronSvg: any;
	isMobile?: boolean;
	className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export const SortTrigger = forwardRef<HTMLButtonElement, SortTriggerProps>(
	(
		{
			triggerLabel: triggerLabelProp = '',
			selectedText,
			chevronSvg,
			isMobile = false,
			className,
			...buttonProps
		},
		ref,
	) => {
		const styles = sortTriggerStyles({ isMobile });

		const triggerLabel = useMemo(() => {
			if (isMobile) return triggerLabelProp;

			return `${triggerLabelProp}: ${selectedText}`;
		}, [triggerLabelProp, selectedText, isMobile]);

		const rootClassName = cx(styles.root, className);

		// Used normal button because eevee button does not support two icons
		return (
			<button
				ref={ref}
				className={rootClassName}
				{...buttonProps}
				data-qa-marker='qaid-product-list-sorting-trigger'
			>
				<Icon
					svg={Customise}
					className={styles.customiseIcon}
					height={isMobile ? 12 : 16}
					width={isMobile ? 12 : 16}
				/>
				<Text as='span' className={styles.label}>
					{triggerLabel}
				</Text>
				<Icon
					className={styles.chevronIcon}
					height={isMobile ? 12 : 16}
					width={isMobile ? 12 : 16}
					svg={chevronSvg}
				/>
			</button>
		);
	},
);

SortTrigger.displayName = 'SortTrigger';
