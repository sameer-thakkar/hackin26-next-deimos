import React from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { NewLH4 } from 'Components/common/localizedTags/localizedHeading4';

export const VoucherGridCellLabel = ({
	children,
	testId,
}: {
	children: React.ReactNode;
	testId: string;
}) => (
	<NewLH4
		color='semantics.text.grey.3'
		textStyle={'Semantics/UI Label/Small'}
		className={css({ fontSize: '12px' })}
		testId={testId}
	>
		{children}
	</NewLH4>
);

export const VoucherGridCellValue = ({
	children,
	['data-testid']: dataTestId,
}: {
	children: React.ReactNode;
	'data-testid': string;
}) => (
	<Text
		textStyle={'Semantics/Para/Regular'}
		color={'semantics.text.grey.2'}
		className={css({ fontSize: '14px' })}
		data-testid={dataTestId}
	>
		{children}
	</Text>
);
