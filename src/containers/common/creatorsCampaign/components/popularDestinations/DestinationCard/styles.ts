import type React from 'react';

import { css } from '@headout/pixie/css';

export const imageStyle: React.CSSProperties = {
	width: '100%',
	height: '100%',
	aspectRatio: '1/1',
	objectFit: 'cover',
	borderRadius: '8px',
};

export const styles = {
	card: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
		cursor: 'pointer',
	}),
	textContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.4',
	}),
	title: css({
		textStyle: 'ui.label.regular.heavy',
		color: 'semantic.text.grey.2',
	}),
	subtitle: css({
		textStyle: 'ui.label.small',
		color: 'semantic.text.grey.3',
	}),
};
