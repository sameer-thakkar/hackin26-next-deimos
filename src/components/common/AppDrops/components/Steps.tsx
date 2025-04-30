/* eslint-disable @next/next/no-img-element */
import React from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { Image } from '@headout/espeon/components/common/Image';

import {
	DROPS_BOLT_ICON_URL,
	DROPS_HIGHLIGHTED_TEXT_LINE_URL,
	DROPS_SPARK_ICON_URL,
	DROPS_SUPPLY_ICON_URL,
} from 'Components/common/AppDrops/constants';
import { stepsRecipe } from 'Components/common/AppDrops/styles';
import type { TStepsProps } from 'Components/common/AppDrops/types';

import { strings } from 'Constants/strings';

export const Steps = ({
	variant = 'default',
	showHighlightedTextLine = true,
}: TStepsProps) => {
	const translations = strings.DROPS.DOWNLOAD_APP_NUDGE;
	const styles = stepsRecipe({ variant });

	return (
		<div data-testid='qaid-drops-banner-steps' className={styles.container}>
			<div
				data-testid='qaid-drops-banner-step-1'
				className={styles.stepItem}
			>
				<div
					data-testid='qaid-drops-banner-step-1-icon-container'
					className={styles.iconContainer}
				>
					<Image
						url={DROPS_SPARK_ICON_URL}
						alt='download'
						width={20}
						height={20}
					/>
				</div>
				<Text
					data-testid='qaid-drops-banner-step-1-text'
					as='span'
					textStyle={'Semantics/UI Label/Small'}
					color={'core.candy.600'}
				>
					{translations.STEP_1}
				</Text>
			</div>
			<div
				data-testid='qaid-drops-banner-step-2'
				className={styles.stepItem}
			>
				<div
					data-testid='qaid-drops-banner-step-2-icon-container'
					className={styles.iconContainer}
				>
					<Image
						url={DROPS_SUPPLY_ICON_URL}
						alt='clock'
						width={20}
						height={20}
					/>
				</div>
				<Text
					data-testid='qaid-drops-banner-step-2-text'
					as='span'
					textStyle={'Semantics/UI Label/Small'}
					color={'core.candy.600'}
					className={styles.textWithTimeStyle}
				>
					{translations.STEP_2}
					<span
						data-testid='qaid-drops-banner-step-2-highlighted-text'
						className={styles.highlightedText}
					>
						{translations.STEP_2_HIGHLIGHT}
						<Conditional if={showHighlightedTextLine}>
							<img
								data-testid='qaid-drops-banner-step-2-highlighted-text-line'
								src={DROPS_HIGHLIGHTED_TEXT_LINE_URL}
								alt='highlighted-text-line'
								className={styles.textLineImage}
							/>
						</Conditional>
					</span>
					{translations.STEP_2_PART_1}
				</Text>
			</div>
			<div
				data-testid='qaid-drops-banner-step-3'
				className={styles.stepItem}
			>
				<div
					data-testid='qaid-drops-banner-step-3-icon-container'
					className={styles.iconContainer}
				>
					<Image
						data-testid='qaid-drops-banner-step-3-icon'
						url={DROPS_BOLT_ICON_URL}
						alt='lightning'
						width={20}
						height={20}
					/>
				</div>
				<Text
					data-testid='qaid-drops-banner-step-3-text'
					as='span'
					textStyle={'Semantics/UI Label/Small'}
					color={'core.candy.600'}
				>
					{translations.STEP_3}
				</Text>
			</div>
		</div>
	);
};
