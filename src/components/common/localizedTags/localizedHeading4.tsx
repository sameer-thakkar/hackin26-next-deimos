import type { ComponentPropsWithoutRef, ComponentPropsWithRef } from 'react';
import React from 'react';

import { Text } from '@headout/eevee';

interface Props extends ComponentPropsWithoutRef<'h4'> {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
	testId?: string;
}

/**
 * Localized h4 component
 * Disable google-translate by default
 * @deprecated Use `NewLH4` instead
 */
const LH4 = ({ id, className, onClick, children, testId }: Props) => (
	<h4
		{...(testId && { 'data-testid': testId })}
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
	>
		{children}
	</h4>
);

export default LH4;

export const NewLH4 = ({
	className,
	testId,
	...props
}: ComponentPropsWithRef<typeof Text> & {
	testId?: string;
}) => (
	<Text
		className={`notranslate ${className || ''}`}
		{...props}
		{...(testId && { 'data-testid': testId })}
		as='h4'
	/>
);
