import type { ReactNode } from 'react';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

interface DividerProps {
	children: ReactNode;
	showDivider?: boolean;
}

export const Divider = ({ children, showDivider = true }: DividerProps) => {
	if (!showDivider) {
		return <>{children}</>;
	}
	return (
		<Box
			className={css({
				borderBottomWidth: '1px',
				borderBottomColor: 'semantic.dividers.dark',
				paddingBottom: 'space.40',
			})}
		>
			{children}
		</Box>
	);
};
