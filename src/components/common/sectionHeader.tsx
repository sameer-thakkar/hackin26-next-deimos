import React, { forwardRef } from 'react';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

/**
 * This core component implements a section header with the
 * ability to add custom call to action elements via children
 *
 * @NOTE: Use "block" classes to allow overrides
 */

const feedSectionTitleStyles = css({
	textStyle: 'heading.large',
	color: 'semantic.text.grey.2',

	'@media (max-width: 768px)': {
		textStyle: 'heading.regular',
	},
});

type Props = {
	title?: string;
	subtitle?: string;
	description?: string;
	children?: React.ReactNode;
	headingType?: 'h1' | 'h2';
	titleStyleClassName?: string;
	dataQAMarker?: string;
};

const SectionHeader = (props: Props, ref: any) => {
	const {
		title,
		subtitle,
		description,
		children,
		titleStyleClassName,
		headingType,
		dataQAMarker,
	} = props;

	const computedTitleClassName = `block core-text-header core-section-header ${titleStyleClassName}`;
	const hasFeedSectionTitle =
		titleStyleClassName === 'feed-section-header-title';

	return (
		<div
			data-qa-marker={dataQAMarker}
			ref={ref}
			className='core-section-header-container'
		>
			<div className='core-section-header-main-content'>
				<div className='core-section-text-container'>
					<Conditional if={title}>
						<Text
							className={cx(
								hasFeedSectionTitle && feedSectionTitleStyles,
								computedTitleClassName,
							)}
							as={headingType || 'h2'}
						>
							{title}
						</Text>
					</Conditional>

					<Conditional if={subtitle}>
						<p className='block core-text core-section-text'>
							{subtitle}
						</p>
					</Conditional>
				</div>

				<Conditional if={children}>
					<div className='core-section-cta'>{children}</div>
				</Conditional>
			</div>

			<Conditional if={description}>
				<p className='block core-text core-section-text'>
					{description}
				</p>
			</Conditional>
		</div>
	);
};

SectionHeader.defaultProps = {
	titleStyleClassName: '',
	headingType: 'h2',
};

// @ts-expect-error TS(2345): Argument of type '{ (props: Props, ref: any): Elem... Remove this comment to see the full error message
export default forwardRef(SectionHeader);
