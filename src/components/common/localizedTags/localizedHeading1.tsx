import type { ComponentPropsWithRef } from 'react';
import React from 'react';

import { Text } from '@headout/eevee';

type Props = {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
	testId?: string;
};

/**
 * Localized h1 component
 * Disable google-translate by default
 * @deprecated Use `NewLH1` instead
 */
const LH1 = ({ id, className, onClick, children, testId }: Props) => (
	<h1
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
		{...(testId && { 'data-testid': testId })}
	>
		{children}
	</h1>
);

export default LH1;

export const NewLH1 = ({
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
		as='h1'
	/>
);
