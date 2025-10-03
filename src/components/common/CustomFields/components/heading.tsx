import { memo } from 'react';

import { Box, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import { styles } from '../styles';
import type { FormSectionHeadingProps } from '../types';

export const FormSectionHeading = memo<FormSectionHeadingProps>(
	({ title, subtitle, addExtraMargin, qaMarker, isMobile }) => (
		<Box className={styles.headingBlock(addExtraMargin)}>
			<Text
				as='h2'
				className='block'
				color='semantic.text.grey.2'
				textStyle={isMobile ? 'heading.regular' : 'heading.large'}
				data-qa-marker={qaMarker}
			>
				{title}
			</Text>
			<Conditional if={!isMobile}>
				<Text
					as='h6'
					color='semantic.text.grey.3'
					textStyle='ui.label.regular'
				>
					{subtitle}
				</Text>
			</Conditional>
		</Box>
	),
);

FormSectionHeading.displayName = 'FormSectionHeading';
